import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../../services/api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try {
      setBusy(true);
      await API.post("/auth/register", form);
      toast.success("Registration successful. Please log in.");
      navigate("/");
    } catch (error) { toast.error(error?.response?.data?.message || "Registration failed"); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-700 grid place-items-center p-5">
    <form onSubmit={submit} className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md space-y-4">
      <h1 className="text-3xl font-bold text-center">Create Student Account</h1>
      <p className="text-center text-slate-500">Join the Quiz Management Platform</p>
      {["name","email","password"].map(field=><label key={field} className="block text-sm font-medium capitalize">{field}<input required name={field} type={field==="password"?"password":field==="email"?"email":"text"} minLength={field==="password"?8:undefined} value={form[field]} onChange={change} className="mt-1 w-full border rounded-xl p-3" placeholder={`Enter ${field}`}/></label>)}
      <button disabled={busy} className="w-full rounded-xl bg-indigo-600 text-white py-3 font-semibold disabled:opacity-50">{busy?"Creating...":"Register"}</button>
      <p className="text-center text-sm text-slate-500">Already registered? <Link className="text-indigo-600 font-semibold" to="/">Login</Link></p>
    </form>
  </main>;
}
