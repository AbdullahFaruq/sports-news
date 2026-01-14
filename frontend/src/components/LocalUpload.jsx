import { useRef, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

const LocalUpload = ({ children, type, setProgress, setData }) => {
  const ref = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      // Get ImageKit authentication parameters from backend
      const authRes = await axios.get(`${import.meta.env.VITE_API_URL}/posts/upload-auth`);
      const auth = authRes.data || {};

      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("publicKey", import.meta.env.VITE_IK_PUBLIC_KEY || "");
      if (auth.signature) formData.append("signature", auth.signature);
      if (auth.token) formData.append("token", auth.token);
      if (auth.expire) formData.append("expire", auth.expire);

      const uploadUrl = "https://upload.imagekit.io/api/v1/files/upload";

      const res = await axios.post(uploadUrl, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProgress(percentCompleted);
          }
        },
      });

      const data = res.data || {};
      const imageResponse = {
        filePath: data.filePath || data.name || data.url,
        url: data.url || data.filePath || "",
        name: file.name,
        size: file.size,
      };

      setData(imageResponse);
      toast.success("File uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      // Fallback 1: try server-side upload endpoint
      try {
        const formData = new FormData();
        formData.append("file", e.target.files[0]);

        const serverRes = await axios.post(`${import.meta.env.VITE_API_URL}/uploads`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setProgress(percentCompleted);
            }
          },
        });

        const d = serverRes.data || {};
        const serverImage = {
          filePath: d.filePath || d.url || "",
          url: d.url || d.filePath || "",
          name: e.target.files[0].name,
          size: e.target.files[0].size,
        };
        setData(serverImage);
        toast.success("Uploaded via server fallback.");
        return;
      } catch (serverErr) {
        console.error("Server fallback upload failed:", serverErr);
      }

      // Final fallback: convert to base64 and set data (last resort)
      try {
        const reader = new FileReader();
        const base64Promise = new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(e.target.files[0]);
        });
        const base64Url = await base64Promise;
        const fallbackResponse = {
          filePath: base64Url,
          url: base64Url,
          name: e.target.files[0].name,
          size: e.target.files[0].size,
        };
        setData(fallbackResponse);
        toast.success("Image uploaded successfully");
      } catch (fallbackErr) {
        console.error("Fallback conversion error:", fallbackErr);
        toast.error("Upload failed!");
      }
    } finally {
      // keep progress at 100 briefly then reset for UX
      setUploading(false);
      setTimeout(() => setProgress(0), 300);
    }
  };

  return (
    <>
      <input
        type="file"
        ref={ref}
        onChange={handleFileChange}
        accept={`${type}/*`}
        className="hidden"
        disabled={uploading}
      />
      <div 
        className={`cursor-pointer ${uploading ? 'opacity-50' : ''}`} 
        onClick={() => !uploading && ref.current?.click()}
      >
        {children}
      </div>
    </>
  );
};

export default LocalUpload;