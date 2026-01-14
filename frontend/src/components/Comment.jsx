import { format } from "timeago.js";
import Image from "./Image";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import axios from "axios";
import { useState } from "react";

const Comment = ({ comment, postId }) => {
  const { user } = useUser();
  const { getToken } = useAuth();
  const role = user?.publicMetadata?.role;
  const currentClerkId = user?.id || user?.userId || user?.clerkUserId || user?.external_id || null;

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const token = await getToken();
      return axios.delete(
        `${import.meta.env.VITE_API_URL}/comments/${comment._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      toast.success("Comment deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response.data);
    },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.desc || "");

  const updateMutation = useMutation({
    mutationFn: async (updated) => {
      const token = await getToken();
      return axios.put(`${import.meta.env.VITE_API_URL}/comments/${comment._id}`, updated, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      toast.success("Comment updated successfully");
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error(error.response?.data || "Failed to update comment");
    },
  });

  return (
    <div className="p-4 bg-slate-50 rounded-xl mb-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {comment.user.img && (
            <Image
              src={comment.user.img}
              className="w-10 h-10 rounded-full object-cover"
              w="40"
            />
          )}
          <div>
            <div className="font-medium">@{comment.user.username}</div>
            <div className="text-sm text-gray-500">{format(comment.createdAt)}</div>
          </div>
        </div>
        <div>
          {user && ( (comment.user.username === user.username) || (comment.user.clerkUserId && comment.user.clerkUserId === currentClerkId) ) && (
            <>
              <span
                className="text-xs text-blue-500 hover:text-blue-700 cursor-pointer mr-3"
                onClick={() => setIsEditing((s) => !s)}
              >
                {isEditing ? "cancel" : "edit"}
              </span>
            </>
          )}
          {user && ( (comment.user.username === user.username) || (comment.user.clerkUserId && comment.user.clerkUserId === currentClerkId) || role === "admin") && (
            <span
              className="text-xs text-red-300 hover:text-red-500 cursor-pointer"
              onClick={() => mutation.mutate()}
            >
              delete
              {mutation.isPending && <span>(in progress)</span>}
            </span>
          )}
        </div>
      </div>
      <div className="mt-4">
        {isEditing ? (
          <div className="flex flex-col gap-2">
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="p-3 rounded" />
            <div className="flex gap-2">
              <button
                className="bg-blue-800 text-white px-3 py-1 rounded"
                onClick={() => updateMutation.mutate({ desc: editText })}
                disabled={updateMutation.isPending || editText.trim().length === 0}
              >
                Save
              </button>
              <button className="px-3 py-1 rounded border" onClick={() => { setIsEditing(false); setEditText(comment.desc); }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p>{comment.desc}</p>
        )}
      </div>
    </div>
  );
};

export default Comment;
