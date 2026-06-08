export interface SignupFormData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;

    dateOfBirth: string;
    age: number | null;

    addressLine1: string;
    addressLine2: string;

    city: string;
    state: string;
    country: string;
    postalCode: string;

    password: string;
    confirmPassword: string;
}


export const INITIAL_SIGNUP_FORM: SignupFormData =
{
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    age: null,
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",

    password: "",
    confirmPassword: "",
};