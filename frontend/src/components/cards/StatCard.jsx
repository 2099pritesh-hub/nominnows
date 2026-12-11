const StatCard = ({ title, value, Icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
      </div>
      {Icon ? <Icon className={`w-8 h-8 ${color}`} /> : null}
    </div>
  );
  
  export default StatCard;
  