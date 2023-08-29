import { useState, useContext, createContext, useEffect } from "react";

const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [token, setToken] = useState(null)
   const initUser = async (data) => {
    setUser(data.user);
    setToken(data.auth);
    runLogoutTimer(data.auth.expiryInSeconds * 1000);
    data.auth.expiryDate =
      new Date().getTime() + (data.auth.expiryInSeconds * 1000);
    localStorage.setItem(
      "user",
      JSON.stringify({
        ...data,
      })
    );
  };
  function runLogoutTimer(time) {
    setTimeout(() => {
      logout();
    }, time);
  }
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

    return (
        <AuthContext.Provider
          value={{initUser ,logout,user,setUser,userData,setUserData}}
        >
          {children}
        </AuthContext.Provider>
      );
    }
export const useAuth = () => useContext(AuthContext);
