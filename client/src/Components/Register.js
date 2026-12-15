import { Form, FormGroup, Label, Button } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerUser } from "../Features/UserSlice";
import { userSchemaValidation } from "../Validations/UserValidations";
import { useToast } from "./Toast";
import Logo from "./Logo";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState("");

  //For form validation using react-hook-form
  const {
    register,
    handleSubmit, // Submit the form when this is called
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(userSchemaValidation), //Associate the Yup validation schema using the resolver
  });

  // Handle form submission (runs only when the validation passes)
  const onSubmit = async (data) => {
    setServerError("");
    try {
      await dispatch(
        registerUser({ name: data.name, email: data.email, password: data.password }),
      ).unwrap();
      toast("Account created. Please log in.");
      navigate("/login"); //redirect to login component
    } catch (err) {
      setServerError(typeof err === "string" ? err : "Registration failed");
    }
  };

  return (
    <section className="lf-login">
      <div className="lf-login-card">
        <Logo size={72} color="#1E3A8A" />
        <h1>Campus Lost &amp; Found</h1>
        <p className="lf-login-sub">Create your student account</p>

        <Form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormGroup>
            <Label for="name" className="form-label">Full name</Label>
            <input id="name" type="text" className="form-control" placeholder="Full name" {...register("name")} />
            <p className="lf-error">{errors.name?.message}</p>
          </FormGroup>

          <FormGroup>
            <Label for="email" className="form-label">Email</Label>
            <input id="email" type="email" className="form-control" placeholder="student@university.edu" {...register("email")} />
            <p className="lf-error">{errors.email?.message}</p>
          </FormGroup>

          <FormGroup>
            <Label for="password" className="form-label">Password</Label>
            <input id="password" type="password" className="form-control" placeholder="Password" {...register("password")} />
            <p className="lf-error">{errors.password?.message}</p>
          </FormGroup>

          <FormGroup>
            <Label for="confirmpassword" className="form-label">Confirm password</Label>
            <input id="confirmpassword" type="password" className="form-control" placeholder="Confirm password" {...register("confirmpassword")} />
            <p className="lf-error">{errors.confirmpassword?.message}</p>
          </FormGroup>

          {serverError && <div className="lf-server-error">{serverError}</div>}

          <Button type="submit" color="primary" disabled={isSubmitting}>
            Register
          </Button>
        </Form>

        <p className="lf-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
};

export default Register;
