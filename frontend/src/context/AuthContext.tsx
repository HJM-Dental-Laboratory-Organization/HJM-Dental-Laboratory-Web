import React, { createContext, useState, useContext, useEffect } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, inviteCode?: string) => Promise<void>;
  adminRegister: (email: string, name: string) => Promise<string>;
  logout: () => void;
  resetPassword: (email: string) => Promise<void>;
  acceptInvite: (inviteCode: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock database for users and invites
interface MockUser {
  id: string;
  email: string;
  password: string;
  name: string;
  role: "admin" | "user";
}

interface Invite {
  code: string;
  email: string;
  name: string;
  createdAt: number;
  expiresAt: number;
  accepted: boolean;
}

const initializeMockDb = () => {
  const dbKey = "hjm_mock_db";
  let db = localStorage.getItem(dbKey);
  if (!db) {
    const initialDb = {
      users: [
        {
          id: "admin_1",
          email: "admin@hjmdental.com",
          password: "admin123",
          name: "Administrator",
          role: "admin" as const,
        },
      ],
      invites: [],
    };
    localStorage.setItem(dbKey, JSON.stringify(initialDb));
    return initialDb;
  }
  return JSON.parse(db);
};

const getDb = () => {
  const dbKey = "hjm_mock_db";
  const db = localStorage.getItem(dbKey);
  return db ? JSON.parse(db) : initializeMockDb();
};

const saveDb = (db: any) => {
  const dbKey = "hjm_mock_db";
  localStorage.setItem(dbKey, JSON.stringify(db));
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeMockDb();
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const db = getDb();
      const dbUser = db.users.find((u: MockUser) => u.email === email && u.password === password);

      if (!dbUser) {
        throw new Error("Invalid email or password");
      }

      const mockUser: User = {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
      };
      setUser(mockUser);
      localStorage.setItem("user", JSON.stringify(mockUser));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string, inviteCode?: string) => {
    setIsLoading(true);
    try {
      const db = getDb();

      if (inviteCode) {
        const invite = db.invites.find((inv: Invite) => inv.code === inviteCode && !inv.accepted && inv.expiresAt > Date.now());
        if (!invite) {
          throw new Error("Invalid or expired invite code");
        }

        if (invite.email !== email) {
          throw new Error("Email does not match the invite");
        }

        const newUser: MockUser = {
          id: `user_${Date.now()}`,
          email,
          password,
          name: invite.name,
          role: "user",
        };

        db.users.push(newUser);
        invite.accepted = true;
        saveDb(db);

        const mockUser: User = {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
        };
        setUser(mockUser);
        localStorage.setItem("user", JSON.stringify(mockUser));
      } else {
        throw new Error("Invalid registration");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const adminRegister = async (email: string, name: string): Promise<string> => {
    setIsLoading(true);
    try {
      const db = getDb();
      const currentUser = user;

      if (!currentUser || currentUser.role !== "admin") {
        throw new Error("Only admins can invite users");
      }

      const inviteCode = `invite_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const invite: Invite = {
        code: inviteCode,
        email,
        name,
        createdAt: Date.now(),
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
        accepted: false,
      };

      db.invites.push(invite);
      saveDb(db);

      return inviteCode;
    } finally {
      setIsLoading(false);
    }
  };

  const acceptInvite = async (inviteCode: string, password: string) => {
    setIsLoading(true);
    try {
      const db = getDb();
      const invite = db.invites.find((inv: Invite) => inv.code === inviteCode && !inv.accepted && inv.expiresAt > Date.now());

      if (!invite) {
        throw new Error("Invalid or expired invite code");
      }

      const newUser: MockUser = {
        id: `user_${Date.now()}`,
        email: invite.email,
        password,
        name: invite.name,
        role: "user",
      };

      db.users.push(newUser);
      invite.accepted = true;
      saveDb(db);

      const mockUser: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      };
      setUser(mockUser);
      localStorage.setItem("user", JSON.stringify(mockUser));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        adminRegister,
        logout,
        resetPassword,
        acceptInvite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
