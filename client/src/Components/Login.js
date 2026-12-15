import { Form, FormGroup, Label, Button } from "reactstrap";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { login } from "../Features/UserSlice";
import { loginSchemaValidation } from "../Validations/UserValidations";
import Logo from "./Logo";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loggedIn = useSelector((state) => state.users.user?.email);
  const [serverError, setServerError] = useState("");

  //For form validation using react-hook-form + yup
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(loginSchemaValidation) });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await dispatch(login(data)).unwrap(); //dispatch a login action from the user slice.
      navigate("/");
    } catch (err) {
      setServerError(typeof err === "string" ? err : "Login failed");
    }
  };

  // already logged in -> go to home
  if (loggedIn) return <Navigate to="/" replace />;

  return (
    <section className="lf-login">
      <div className="lf-login-card">
        <Logo size={72} color="#1E3A8A" />
        <h1>Campus Lost &amp; Found</h1>
        <p className="lf-login-sub">Sign in with your university email</p>

        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormGroup>
            <Label for="email" className="form-label">Email</Label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="student@university.edu"
              {...register("email")}
            />
            <p className="lf-error">{errors.email?.message}</p>
          </FormGroup>

          <FormGroup>
            <Label for="password" className="form-label">Password</Label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Password"
              {...register("password")}
            />
            <p className="lf-error">{errors.password?.message}</p>
          </FormGroup>

          {serverError && <div className="lf-server-error">{serverError}</div>}

          <Button type="submit" color="primary" disabled={isSubmitting}>
            Login
          </Button>
        </Form>

        <p className="lf-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
