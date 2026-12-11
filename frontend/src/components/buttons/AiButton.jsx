const AiButton = ({ label, icon: Icon, onClick }) => (
    <button 
      onClick={onClick}
      type="button"
      className="w-full flex items-center space-x-2 bg-gray-100 py-2 px-3 rounded-xl hover:bg-gray-200 transition duration-200 ease-in-out"
    >
      {Icon && <Icon className="w-4 h-4 text-gray-600" />}
      <span>{label}</span>
    </button>
  );
  
  export default AiButton;
  