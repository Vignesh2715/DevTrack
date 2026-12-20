import { useContext } from "react";
import AuthContext from "./AuthContextObject";

// Custom hook to access authentication
export const useAuth = () => {
  return useContext(AuthContext);
};
