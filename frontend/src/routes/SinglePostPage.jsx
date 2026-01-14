import { Link, useParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import Image from "../components/Image";
import PostMenuActions from "../components/PostMenuActions";
import Search from "../components/Search";
import Comments from "../components/Comments";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { format } from "timeago.js";

const fetchPost = async (slug) => {
  const res = await axios.get(`${import.meta.env.VITE_API_URL}/posts/${slug}`);
  return res.data;
};

const SinglePostPage = () => {
  const { slug } = useParams();

  const { isPending, error, data } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => fetchPost(slug),
  });

  if (isPending) return "loading...";
  if (error) return "Something went wrong!" + error.message;
  if (!data) return "Post not found!";

  const { user, isLoaded, isSignedIn } = useUser();

  const isAdmin = user?.publicMetadata?.role === "admin" || false;

  return (
    <div className="flex flex-col gap-8">
      {/* detail */}
      <div className="flex gap-8">
        <div className="lg:w-3/5 flex flex-col gap-8">
          <h1 className="text-xl md:text-3xl xl:text-4xl 2xl:text-5xl font-semibold">
            {data.title}
          </h1>
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <span>Written by</span>
            <Link className="text-blue-800">{data.user.username}</Link>
            <span>on</span>
            <Link className="text-blue-800">{data.category}</Link>
            <span>{format(data.createdAt)}</span>
          </div>
          <p className="text-gray-500 font-medium">{data.desc}</p>
        </div>
        {data.img && (
          <div className="hidden lg:block w-2/5">
            {data.img.startsWith("data:") ? (
              <img
                src={data.img}
                alt={data.title}
                width="600"
                className="rounded-2xl object-cover"
              />
            ) : (
              // Use Image component for hosted / ImageKit images
              <Image
                src={data.img}
                className="rounded-2xl object-cover w-full h-64"
                w="600"
              />
            )}
          </div>
        )}
      </div>
      {/* content */}
      <div className="flex flex-col md:flex-row gap-12 justify-between">
        {/* text */}
        <div className="lg:text-lg flex flex-col gap-6 text-justify">
          <div dangerouslySetInnerHTML={{ __html: data.content }} />
        </div>
        {/* menu */}
        <div className="px-4 h-max sticky top-8">
          {isAdmin && (
            <>
              <h1 className="mb-4 text-sm font-medium">Author</h1>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-8">
                  {data.user.img && (
                    <Image
                      src={data.user.img}
                      className="w-12 h-12 rounded-full object-cover"
                      w="48"
                      h="48"
                    />
                  )}
                  <Link className="text-blue-800">{data.user.username}</Link>
                </div>
                {/* Description and social links intentionally removed per UI simplification request */}
              </div>
              <PostMenuActions post={data} />
            </>
          )}
          <h1 className="mt-8 mb-4 text-sm font-medium">Categories</h1>
          <div className="flex flex-col gap-2 text-sm">
            <Link className="underline">All</Link>
            <Link className="underline" to="/posts?cat=news">
              News
            </Link>
            <Link className="underline" to="/posts?cat=matches">
              Matches
            </Link>
            <Link className="underline" to="/posts?cat=transfers">
              Transfers
            </Link>
          </div>
          <h1 className="mt-8 mb-4 text-sm font-medium">Search</h1>
          <Search />
        </div>
      </div>
      <Comments postId={data._id}/>
    </div>
  );
};

export default SinglePostPage;
