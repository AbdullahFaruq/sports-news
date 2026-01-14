import { useAuth, useUser } from "@clerk/clerk-react";
import "react-quill-new/dist/quill.snow.css";
import ReactQuill from "react-quill-new";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import LocalUpload from "../components/LocalUpload";

const EditPost = () => {
  const { slug } = useParams();
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const [value, setValue] = useState("");
  const [cover, setCover] = useState("");
  const [img, setImg] = useState("");
  const [category, setCategory] = useState("news");
  const [progress, setProgress] = useState(0);
  const [initial, setInitial] = useState(null);

  const { data, isPending, error } = useQuery({
    queryKey: ["post-edit", slug],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/posts/${slug}`);
      return res.data;
    },
    enabled: !!slug,
  });

  useEffect(() => {
    if (data) {
      setInitial(data);
      setValue(data.content || "");
      setCover({ filePath: data.img });
      setCategory(data.category || "news");
    }
  }, [data]);
  const mutation = useMutation({
    mutationFn: async (updatedPost) => {
      const token = await getToken();
      return axios.put(
        `${import.meta.env.VITE_API_URL}/posts/${initial._id}`,
        updatedPost,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    },
    onSuccess: (res) => {
      toast.success("Post has been updated");
      navigate(`/${res.data.slug}`);
    },
    onError: (error) => {
      console.error('Post update error:', error);
      const serverMsg = error.response?.data;
      const message = typeof serverMsg === 'string' ? serverMsg : JSON.stringify(serverMsg || error.message);
      toast.error(`Failed to update post: ${message}`);
    },
  });

  if (isPending) return "loading...";
  if (error) return "Something went wrong!" + error.message;
  if (!data) return "Post not found!";

  // Allow only admin to edit (per request). Non-admins and unauthenticated users cannot see edit/delete.
  const isAdmin = user?.publicMetadata?.role === "admin" || false;
  if (isLoaded && isSignedIn && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] md:h-[calc(100vh-80px)]">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
        <p className="text-gray-600">Only administrators can edit posts.</p>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const dataToSend = {
      img: cover.filePath || "",
      title: formData.get("title"),
      category: category,
      desc: formData.get("desc"),
      content: value,
    };

    mutation.mutate(dataToSend);
  };

  return (
    <div className="h-[calc(100vh-64px)] md:h-[calc(100vh-80px)] flex flex-col gap-6">
      <h1 className="text-cl font-light">Edit Post</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-1 mb-6">
        <LocalUpload type="image" setProgress={setProgress} setData={setCover} initialData={cover}>
          <button type="button" className="w-max p-2 shadow-md rounded-xl text-sm text-gray-500 bg-white">
            Update cover image
          </button>
        </LocalUpload>
        <input
          defaultValue={initial?.title}
          className="text-4xl font-semibold bg-transparent outline-none"
          type="text"
          placeholder="Post Title"
          name="title"
        />
        <div className="flex items-center gap-4">
          <label htmlFor="" className="text-sm">
            Choose a category:
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} name="category" id="" className="p-2 rounded-xl bg-white shadow-md">
            <option value="news">News</option>
            <option value="matches">Matches</option>
            <option value="transfers">Transfers</option>
          </select>
        </div>
        <textarea defaultValue={initial?.desc} className="p-4 rounded-xl bg-white shadow-md" name="desc" placeholder="Post summary" />
        <div className="flex flex-1 ">
          <div className="flex flex-col gap-2 mr-2">
            <LocalUpload type="image" setProgress={setProgress} setData={setImg}>
              🌆
            </LocalUpload>
          </div>
          <ReactQuill
            theme="snow"
            className="flex-1 rounded-xl bg-white shadow-md"
            value={value}
            onChange={setValue}
            readOnly={0 < progress && progress < 100}
          />
        </div>
        <button disabled={mutation.isPending || (0 < progress && progress < 100)} className="bg-blue-800 text-white font-medium rounded-xl mt-4 p-2 w-36 disabled:bg-blue-400 disabled:cursor-not-allowed">
          {mutation.isPending ? "Loading..." : "Update"}
        </button>
        {"Progress:" + progress}
      </form>
    </div>
  );
};

export default EditPost;
