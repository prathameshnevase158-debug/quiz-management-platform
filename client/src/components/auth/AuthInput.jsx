
const AuthInput = ({
  label,
  type,
  name,
  value,
  onChange,
  placeholder,
  icon,
}) => {
  return (
    <div className="mb-5">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <div className="flex items-center border border-gray-300 rounded-xl px-4 py-3 bg-white focus-within:ring-2 focus-within:ring-indigo-500">
        <span className="text-gray-400 mr-3">{icon}</span>

        <input
          className="w-full outline-none bg-transparent"
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
};

export default AuthInput;