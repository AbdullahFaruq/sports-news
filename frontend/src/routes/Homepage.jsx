import { Link } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import MainCategories from "../components/MainCategories";

import PostList from "../components/PostList";

const Homepage = () => {
  const { user, isSignedIn } = useUser();
  const userRole = user?.publicMetadata?.role || user?.privateMetadata?.role;
  const isAdmin = isSignedIn && userRole === 'admin';

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* BREADCRUMB */}
      <div className="flex gap-4">
        <Link to="/">Home</Link>
        <span>•</span>
        <span className="text-blue-800">Posts</span>
      </div>
      {/* INTRODUCTION */}
      <div className="flex items-center justify-between">
        {/* titles */}
        <div className="">
          <h1 className="text-gray-800 text-2xl md:text-5xl lg:text-6xl font-bold">
            Your Ultimate Football Destination
          </h1>
          <p className="mt-8 text-md md:text-xl">
            Stay ahead of the game with breaking news, match analysis, and exclusive transfer updates from the world of football.
          </p>
        </div>
        {/* animated button - only show for admins */}
        {isAdmin && (
          <Link to="write" className="hidden md:block relative">
            <svg
              viewBox="0 0 200 200"
              width="200"
              height="200"
              className="text-lg tracking-widest"
            >
              <path
                id="circlePath"
                fill="none"
                d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0"
              />
              <text>
                <textPath href="#circlePath" startOffset="0%">
                  Create Post •
                </textPath>
                <textPath href="#circlePath" startOffset="50%">
                  Admin Only •
                </textPath>
              </text>
            </svg>
            <button className="absolute top-0 left-0 right-0 bottom-0 m-auto w-20 h-20 bg-blue-800 rounded-full flex items-center justify-center">
              {/* Plus icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="40"
                height="40"
                fill="none"
                stroke="white"
                strokeWidth="3"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </Link>
        )}
      </div>
      {/* CATEGORIES */}
      <MainCategories />

      {/* POST LIST */}
      <div className="">
        <h1 className="my-8 text-2xl text-gray-600">Recent Posts</h1>
        <PostList />
      </div>
    </div>
  );
};

export default Homepage;
