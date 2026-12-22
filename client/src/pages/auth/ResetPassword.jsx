import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import API from "../../services/api";
import toast from "react-hot-toast";
export default function ResetPassword() {
  const [params] = useSearchParams();
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  const submit = async e => {
    e.preventDefault();
    try { setBusy(true); await API.post("/auth/reset-password",{ token:params.get("token"), password }); toast.success("Password reset. Please log in."); navigate("/"); }
    catch(err){toast.error(err?.response?.data?.message || "Reset failed");}
    finally{setBusy(false);}
  };
  return <main className="min-h-screen grid place-items-center bg-slate-100 p-5"><form onSubmit={submit} className="bg-white rounded-2xl p-8 w-full max-w-md shadow space-y-4"><h1 className="text-2xl font-bold">Reset Password</h1><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="New password (8+ characters)" className="w-full border rounded-xl p-3"/><button disabled={busy || !params.get("token")} className="w-full bg-indigo-600 text-white rounded-xl py-3">Update Password</button><Link to="/" className="block text-center text-indigo-600">Back to login</Link></form></main>;
}
