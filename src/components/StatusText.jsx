import {
  Camera,
  Headphones,
  Home,
  Laptop,
  Package,
  Smartphone,
  WashingMachine,
  Wrench
} from "lucide-react";
import { STATUS_COLORS } from "../utils/dates";
export function CategoryIcon({
  category,
  className = "w-4 h-4"
}) {
  switch (category) {
    case "Computers":
      return <Laptop className={className} />;
    case "Electronics":
      return <Smartphone className={className} />;
    case "Appliances":
      return <WashingMachine className={className} />;
    case "Audio":
      return <Headphones className={className} />;
    case "Photography":
      return <Camera className={className} />;
    case "Home":
      return <Home className={className} />;
    case "Tools":
      return <Wrench className={className} />;
    default:
      return <Package className={className} />;
  }
}
const STATUS_SHORT_LABEL = {
  active: "Under warranty",
  expiring: "Expiring soon",
  expired: "Expired",
  none: "No warranty",
  unknown: "Unknown"
};
export function WarrantyStatusText({
  status,
  className = ""
}) {
  return <span
    className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${STATUS_COLORS[status]} ${className}`}
  >
      {STATUS_SHORT_LABEL[status]}
    </span>;
}
