import Comment from "../models/comment.model.js";
import User from "../models/user.model.js";

export const getPostComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate("user", "username img name clerkUserId")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    console.error('Error in getPostComments:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
};

export const addComment = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    const postId = req.params.postId;

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    let user = await User.findOne({ clerkUserId });

    // If user doesn't exist in our DB yet, create it from Clerk session claims
    if (!user) {
      const userInfo = req.auth.sessionClaims;
      user = new User({
        clerkUserId,
        username: userInfo?.username || userInfo?.email || `user_${clerkUserId.slice(-8)}`,
        name:
          userInfo?.name || userInfo?.fullName || `${userInfo?.firstName || ""} ${userInfo?.lastName || ""}`.trim() ||
          userInfo?.username || "",
        email: userInfo?.email || `${clerkUserId}@temp.com`,
        img: userInfo?.profile_img_url || userInfo?.profile_image_url || "",
      });
      await user.save();
      console.log('Created new user for comment:', user);
    }

    const newComment = new Comment({
      ...req.body,
      user: user._id,
      post: postId,
    });

    const savedComment = await newComment.save();

    res.status(201).json(savedComment);
  } catch (error) {
    console.error('Error in addComment:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    const id = req.params.id;

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    const role = req.auth.sessionClaims?.metadata?.role || "user";

    // Fetch the comment with its post so we can check post ownership
    const comment = await Comment.findById(id).populate("post", "user");

    if (!comment) {
      return res.status(404).json("Comment not found!");
    }

    // Allow admins to delete any comment
    if (role === "admin") {
      await Comment.findByIdAndDelete(id);
      return res.status(200).json("Comment has been deleted");
    }

    const user = await User.findOne({ clerkUserId });

    if (!user) {
      return res.status(404).json("User not found!");
    }

    // If the user is the author of the comment, allow delete
    if (comment.user?.toString() === user._id.toString()) {
      await Comment.findByIdAndDelete(id);
      return res.status(200).json("Comment deleted");
    }

    // If the user is the owner of the post the comment belongs to, allow delete
    if (comment.post && comment.post.user && comment.post.user.toString() === user._id.toString()) {
      await Comment.findByIdAndDelete(id);
      return res.status(200).json("Comment deleted by post owner");
    }

    // Otherwise, forbidden
    return res.status(403).json("You can delete only your comment or if you are the post owner/admin!");
  } catch (error) {
    console.error('Error in deleteComment:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
};

export const updateComment = async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    const id = req.params.id;

    if (!clerkUserId) {
      return res.status(401).json("Not authenticated!");
    }

    const role = req.auth.sessionClaims?.metadata?.role || "user";

    // Admins may update any comment
    if (role === "admin") {
      const updated = await Comment.findByIdAndUpdate(id, req.body, { new: true });
      return res.status(200).json(updated);
    }

    const user = await User.findOne({ clerkUserId });

    if (!user) {
      return res.status(404).json("User not found!");
    }

    const updatedComment = await Comment.findOneAndUpdate(
      { _id: id, user: user._id },
      req.body,
      { new: true }
    );

    if (!updatedComment) {
      return res.status(403).json("You can update only your comment!");
    }

    res.status(200).json(updatedComment);
  } catch (error) {
    console.error('Error in updateComment:', error);
    res.status(500).json({ error: 'Failed to update comment' });
  }
};
