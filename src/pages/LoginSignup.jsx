import { useState } from "react";
function LoginSignup(){
    const[ isLogin, setisLogin]=useState(true);
    const[name, setName]=useState("");
    const[email, setEmail]=useState("");
    const[password, setPassword]=useState("");

    const handleSubmit=(e)=>{
        e.preventDefault();
        if(isLogin){
            alert("Login successful!");
        }else{
            alert("Account created");
        }
    };
    return(
        <div className="flex justify-center items-center min-h-screen bg-gray-100 ">
            <div className="bg-white p-8 rounded-xl w-90">
                <h1 className="text-3xl  text-pink-800 font-bold text-center mb-6">
                    {isLogin? "Login":"Sign Up"}
                </h1>
                <form onSubmit={handleSubmit}>
                    {!isLogin &&(
                        <input type="text" placeholder="Enter full name" value ={name} onChange={(e)=>setName(e.target.value)}
                        className="w-full border border-pink-300  p-3 rounded mb-4" required/>

                    )}
                    <input type="email" placeholder="Enter email address" value={email} onChange={(e)=>setEmail(e.target.value)}
                    className="w-full border border-pink-300 p-3 rounded mb-4" required/>
                     <input type="password" placeholder="Password"  value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full border  border-pink-300  p-3 rounded mb-4" required/>
                    <button type="submit" className="w-full bg-pink-800 text-white p-3 rounded">
                        {isLogin? "Login":"Sign Up"}
                    </button>
          
                </form >
                <p className="text-center mt-5 text-pink-300">
                    {isLogin? "Don't have an account? ": "Already have an account?"}
                    <button onClick={()=>setisLogin(!isLogin)}
                        className="text-pink-800 font-semibold ml-2">
                            {isLogin? "SignUp" :"Login"}

                    </button>
                </p>
            </div>
        </div>
    );
}
export default LoginSignup;
