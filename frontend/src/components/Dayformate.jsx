import { formatDistanceToNow } from "date-fns";

const DaysFormate = ({ created_at }) => {
  const timeAgo = formatDistanceToNow(new Date(created_at), { addSuffix: true });

  return <span>Posted {timeAgo}</span>;
};

export default DaysFormate;
