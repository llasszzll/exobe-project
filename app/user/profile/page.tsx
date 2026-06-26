import { requireAuth } from "@/lib/auth-gaurd";
import { getUserById } from "@/lib/actions/user.actions";
import ProfileForm from "./profile-form";

const UserProfilePage = async () => {
  const session = await requireAuth();
  const user = await getUserById(session.user!.id as string);

  return (
    <ProfileForm
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: (user.address as ProfileFormAddress) ?? null,
      }}
    />
  );
};

type ProfileFormAddress = {
  fullName?: string;
  streetAddress?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
};

export default UserProfilePage;
