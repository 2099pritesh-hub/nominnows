const TextareaField = ({ label, name, value, onChange, required }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <textarea
        name={name}
        rows="10"
        value={value}
        onChange={onChange}
        required={required}
        className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
      />
    </div>
  );


export default TextareaField;