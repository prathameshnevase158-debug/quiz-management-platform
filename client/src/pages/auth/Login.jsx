import { motion } from "framer-motion";
import LoginCard from "../../components/auth/LoginCard";

const Login = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-700 flex justify-center items-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 70 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <LoginCard />
      </motion.div>
    </div>
  );
};

export default Login;