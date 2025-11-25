import { createContext, useContext, useState } from "react";

const StateContext = createContext({
  user: null,
  token: null,
  searchQuery: "", 
  setUser: () => {},
  setToken: () => {},
  setSearchQuery: () => {}, 
});

export const ContextProvider = ({ children }) => {
  const [user, setUser] = useState({});
  const [token, _setToken] = useState(localStorage.getItem('ACCESS_TOKEN'));
  const [searchQuery, setSearchQuery] = useState(""); // Add state

  const setToken = (token) => {
    _setToken(token);
    if (token) {
      localStorage.setItem('ACCESS_TOKEN', token);
    } else {
      localStorage.removeItem('ACCESS_TOKEN');
    }
  }

  return (
    // Pass searchQuery and setSearchQuery here
    <StateContext.Provider value={{ user, token, setUser, setToken, searchQuery, setSearchQuery }}>
      {children}
    </StateContext.Provider>
  );
}

export const useStateContext = () => useContext(StateContext);