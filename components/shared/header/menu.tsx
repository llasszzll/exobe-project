import ModeToggle from "./mode-toggle";
import UserButton from "./user-button";

const Menu = () => {
  return (
    <div className="flex justify-end gap-1">
      <ModeToggle />
      <UserButton />
    </div>
  );
};

export default Menu;
