import Link from "next/link";
import clsx from "clsx"; // Optional: for cleaner className handling

const ActionButton = ({ label, icon: Icon, href, onClick, className = "", color = "indigo" }) => {
  const colorClasses = {
    indigo: "bg-teal-600 hover:bg-teal-700 text-white",
    blue: "bg-blue-600 hover:bg-blue-700 text-white",
    green: "bg-green-600 hover:bg-green-700 text-white",
    red: "bg-red-600 hover:bg-red-700 text-white",
    gray: "bg-gray-600 hover:bg-gray-700 text-white",
    yellow: "bg-yellow-500 hover:bg-yellow-600 text-white",
    white: "bg-white text-black border border-gray-300 hover:bg-gray-100",
    black: "bg-black text-white hover:bg-gray-900",
  };

  const colorClass = colorClasses[color] || colorClasses["indigo"];

  const baseClass = clsx(
    "flex items-center space-x-2 py-3 px-4 rounded-xl shadow transition duration-200 ease-in-out",
    colorClass,
    className
  );

  const content = (
    <div className={baseClass}>
      {Icon && <Icon className="w-5 h-5" />}
      <span>{label}</span>
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    <button onClick={onClick} className="w-full">
      {content}
    </button>
  );
};

export default ActionButton;
