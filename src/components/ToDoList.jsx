import { useState, useEffect } from "react";
import { CircleX,LogOut } from "lucide-react";

// 🔹 Auto Spelling Correct Function
const autoCorrect = async (text) => {
  try {
    const url = `${import.meta.env.VITE_SPELL_API}${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.length > 0) return data[0].word; // first suggestion
    return text;
  } catch (err) {
    console.error("AutoCorrect Error:", err);
    return text;
  }
};


const ToDoList = () => {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);

  // LOGIN STATES
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const [signup, setSignup] = useState(false);

  // Signup inputs
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPass, setSignupPass] = useState("");

  // Login inputs
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // Load saved tasks per user
  useEffect(() => {
    if (user) {
      const savedTasks = JSON.parse(localStorage.getItem(`tasks_${user.username}`)) || [];
      setTasks(savedTasks);
    }
  }, [user]);

  // Save tasks per user
  useEffect(() => {
    if (user) {
      localStorage.setItem(`tasks_${user.username}`, JSON.stringify(tasks));
    }
  }, [tasks, user]);

  // ===========================================================
  // 🔐 LOGIN + SIGNUP AUTH PAGE
  // ===========================================================
  if (!user) {
    return (
      <div className="h-screen w-full flex justify-center bg-cover items-center bg-[url('https://wallpaperaccess.com/full/6540770.jpg')]">
        <div className="p-6 bg-green-300/30 rounded-xl shadow-lg flex flex-col gap-4 w-80">

          <h2 className="font-bold text-xl text-center">
            {signup ? "Create Account" : "Login"}
          </h2>

          {/* -------------------- SIGNUP UI -------------------- */}
          {signup && (
            <>
              <input
                className="border p-2 rounded"
                placeholder="Username"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
              />
              <input
                className="border p-2 rounded"
                placeholder="Email"
                type="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
              />
              <input
                className="border p-2 rounded"
                placeholder="Password"
                type="password"
                value={signupPass}
                onChange={(e) => setSignupPass(e.target.value)}
              />

              <button
                className="px-4 py-2  text-white rounded-lg"
                onClick={() => {
                  if (!signupName || !signupEmail || !signupPass) return alert("Fill all fields!");

                  const users = JSON.parse(localStorage.getItem("users")) || [];

                  if (users.some((u) => u.email === signupEmail)) {
                    return alert("Email already registered!");
                  }

                  const newUser = { username: signupName, email: signupEmail, pass: signupPass };
                  users.push(newUser);
                  localStorage.setItem("users", JSON.stringify(users));
                  localStorage.setItem("user", JSON.stringify(newUser));
                  setUser(newUser);
                }}
              >
                Sign Up
              </button>

              <p
                className="text-sm text-center underline cursor-pointer"
                onClick={() => setSignup(false)}
              >
                Already have an account?
              </p>
            </>
          )}

          {/* -------------------- LOGIN UI -------------------- */}
          {!signup && (
            <>
              <input
                className="border p-2 rounded bg-black/20"
                placeholder="Email or Username"
            
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
              />
              <input
                className="border p-2 rounded bg-black/20"
                placeholder="Password"
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
              />

              <button
                className="px-4 py-2 bg-green-900 text-white rounded-lg"
                onClick={() => {
                  const users = JSON.parse(localStorage.getItem("users")) || [];
                  const found = users.find(
                    (u) =>
                      (u.email === loginUser || u.username === loginUser) &&
                      u.pass === loginPass
                  );
                  if (!found) return alert("Invalid credentials!");
                  localStorage.setItem("user", JSON.stringify(found));
                  setUser(found);
                }}
              >
                Login
              </button>

              <p
                className="text-sm text-center underline cursor-pointer"
                onClick={() => setSignup(true)}
              >
                Create new account
              </p>
            </>
          )}

        </div>
      </div>
    );
  }

  // ===========================================================
  // MAIN TODO APP
  // ===========================================================
  return (
    <div className="bg-[url('https://static.vecteezy.com/system/resources/previews/042/712/089/non_2x/abstract-geometric-modern-with-leaf-wave-green-color-background-for-template-poster-flyer-design-illustration-vector.jpg')] bg-no-repeat bg-cover bg-black/50 h-screen w-full flex justify-center items-center">

      {/* Logout Button */}
      <button
        onClick={() => {
          localStorage.removeItem("user");
          setUser(null);
        }}
        className="absolute top-4 right-4 text-md underline flex items-center gap-2 text-green-900"
      >
        Logout     <LogOut className="w-4 h-4" />
      </button>

      <div className="bg-green-950/30 rounded-3xl p-6 w-96 flex flex-col gap-4 items-center">
        <h1 className="text-green-950 text-2xl font-extrabold underline">
          Daily Tasks
        </h1>

        <div className="flex gap-3 w-full">
          <input
            className="outline-none p-2 border-2 border-green-950 rounded-2xl flex-1"
            placeholder="Enter a task..."
            type="text"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
          <button
            onClick={async () => {
              if (task !== "") {
                const corrected = await autoCorrect(task);
                setTasks([...tasks, { text: corrected, done: false }]);
                setTask("");
              }
            }}
            className="px-4 py-2 text-white bg-green-950 rounded-full cursor-pointer text-xl"
          >
            +
          </button>
        </div>

        <div className="w-full mt-4 flex flex-col gap-3">
          {tasks.map((item, index) => (
            <div
              key={index}
              className="bg-green-100/40 p-3 rounded-xl flex justify-between items-center border border-green-900/40"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => {
                    const newTasks = [...tasks];
                    newTasks[index].done = !newTasks[index].done;
                    setTasks(newTasks);
                  }}
                  className="w-5 h-5 cursor-pointer accent-green-900"
                />
                <span
                  className={`first-letter:uppercase text-green-900 text-sm ${
                    item.done ? "line-through opacity-60" : ""
                  }`}
                >
                  {item.text}
                </span>
              </div>

              <button
                onClick={() => setTasks(tasks.filter((_, i) => i !== index))}
                className="text-green-900 text-2xl font-bold hover:text-red-600"
              >
                <CircleX />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ToDoList;
