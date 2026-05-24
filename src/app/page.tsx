import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ACCESS_TOKEN_KEY, GAME_PATH, LOGIN_PATH } from "@/lib/constants";

const Home = async () => {
  const cookieStore = await cookies();
  const hasToken = cookieStore.has(ACCESS_TOKEN_KEY);

  if (hasToken) {
    redirect(GAME_PATH);
  } else {
    redirect(LOGIN_PATH);
  }
};

export default Home;
