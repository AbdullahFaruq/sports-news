import ImageKit from "imagekit";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";

export const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 2;

    const query = {};

    console.log(req.query);

    const cat = req.query.cat;
    const author = req.query.author;
    const searchQuery = req.query.search;
    const sortQuery = req.query.sort;

    if (cat) {
      query.category = cat;
    }

    if (searchQuery) {
      query.title = { $regex: searchQuery, $options: "i" };
    }

    if (author) {
      const user = await User.findOne({ username: author }).select("_id");

      if (!user) {
        return res.status(404).json("No post found!");
      }

      query.user = user._id;
    }

    let sortObj = { createdAt: -1 };

    if (sortQuery) {
      switch (sortQuery) {
        case "newest":
          sortObj = { createdAt: -1 };
          break;
        case "oldest":
          sortObj = { createdAt: 1 };
          break;
        default:
          break;
      }
    }

    // Return only the fields needed for list views to reduce payload size
    const posts = await Post.find(query)
      .select("title desc img slug createdAt category user")
      .populate("user", "username")
      .sort(sortObj)
      .limit(limit)
      .skip((page - 1) * limit)
      .lean();

    // Count only documents that match the current query (respect filters)
    const totalPosts = await Post.countDocuments(query);
    const hasMore = page * limit < totalPosts;

    res.status(200).json({ posts, hasMore });
  } catch (error) {
    console.error("Error in getPosts:", error);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
};

export const getPost = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug }).populate(
      "user",
      "username img"
    );
    res.status(200).json(post);
  } catch (error) {
    console.error("Error in getPost:", error);
    res.status(500).json({ error: "Failed to fetch post" });
  }
};

export const createPost = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    console.log(req.headers);

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    let user = await User.findOne({ clerkUserId });

    // If user doesn't exist, create it automatically
    if (!user) {
      const userInfo = req.auth.sessionClaims;
      user = new User({
        clerkUserId: clerkUserId,
        username:
          userInfo?.username ||
          userInfo?.email ||
          `user_${clerkUserId.slice(-8)}`,
        name:
          userInfo?.name ||
          userInfo?.fullName ||
          `${userInfo?.firstName || ""} ${userInfo?.lastName || ""}`.trim() ||
          userInfo?.username ||
          "",
        email: userInfo?.email || `${clerkUserId}@temp.com`,
        img: userInfo?.profile_img_url || userInfo?.profile_image_url || "",
      });
      await user.save();
      console.log("Created new user:", user);
    }

    let slug = req.body.title.replace(/ /g, "-").toLowerCase();

    let existingPost = await Post.findOne({ slug });

    let counter = 2;

    while (existingPost) {
      slug = `${slug}-${counter}`;
      existingPost = await Post.findOne({ slug });
      counter++;
    }

    const newPost = new Post({ user: user._id, slug, ...req.body });

    const post = await newPost.save();
    res.status(200).json(post);
  } catch (error) {
    console.error("Error in createPost:", error);
    res.status(500).json({ error: "Failed to create post" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    const role = req.auth.sessionClaims?.metadata?.role || "user";

    if (role === "admin") {
      await Post.findByIdAndDelete(req.params.id);
      return res.status(200).json("Post has been deleted");
    }

    const user = await User.findOne({ clerkUserId });

    const deletedPost = await Post.findOneAndDelete({
      _id: req.params.id,
      user: user._id,
    });

    if (!deletedPost) {
      return res.status(403).json("You can delete only your posts!");
    }

    res.status(200).json("Post has been deleted");
  } catch (error) {
    console.error("Error in deletePost:", error);
    res.status(500).json({ error: "Failed to delete post" });
  }
};

export const updatePost = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    const role = req.auth.sessionClaims?.metadata?.role || "user";

    // If admin, allow update of any post
    if (role === "admin") {
      // If title changed, regenerate slug while preserving uniqueness
      if (req.body.title) {
        let slug = req.body.title.replace(/ /g, "-").toLowerCase();
        let existingPost = await Post.findOne({
          slug,
          _id: { $ne: req.params.id },
        });
        let counter = 2;
        while (existingPost) {
          const candidate = `${slug}-${counter}`;
          existingPost = await Post.findOne({
            slug: candidate,
            _id: { $ne: req.params.id },
          });
          if (!existingPost) {
            slug = candidate;
            break;
          }
          counter++;
        }
        req.body.slug = slug;
      }

      const updated = await Post.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      return res.status(200).json(updated);
    }

    // Regular user: ensure ownership
    const user = await User.findOne({ clerkUserId });

    if (!user) {
      return res.status(401).json("Not authenticated!");
    }

    // If title changed, regenerate slug while preserving uniqueness
    if (req.body.title) {
      let slug = req.body.title.replace(/ /g, "-").toLowerCase();
      let existingPost = await Post.findOne({
        slug,
        _id: { $ne: req.params.id },
      });
      let counter = 2;
      while (existingPost) {
        const candidate = `${slug}-${counter}`;
        existingPost = await Post.findOne({
          slug: candidate,
          _id: { $ne: req.params.id },
        });
        if (!existingPost) {
          slug = candidate;
          break;
        }
        counter++;
      }
      req.body.slug = slug;
    }

    const updatedPost = await Post.findOneAndUpdate(
      { _id: req.params.id, user: user._id },
      req.body,
      { new: true }
    );

    if (!updatedPost) {
      return res.status(403).json("You can update only your posts!");
    }

    res.status(200).json(updatedPost);
  } catch (error) {
    console.error("Error in updatePost:", error);
    res.status(500).json({ error: "Failed to update post" });
  }
};

export const uploadAuth = async (req, res) => {
  try {
    // Initialize ImageKit inside the function to ensure env vars are loaded
    const imagekit = new ImageKit({
      urlEndpoint: process.env.IK_URL_ENDPOINT,
      publicKey: process.env.IK_PUBLIC_KEY,
      privateKey: process.env.IK_PRIVATE_KEY,
    });

    const result = imagekit.getAuthenticationParameters();
    res.send(result);
  } catch (error) {
    console.error("ImageKit initialization error:", error);
    res.status(500).json({ error: "ImageKit configuration error" });
  }
};
