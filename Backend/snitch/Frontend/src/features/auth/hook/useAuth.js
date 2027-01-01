import { setError, setLoading, setUser } from "../state/auth.slice.js";
import { register } from "../service/auth.api.js";
import { useDispatch } from "react-redux";

export const useAuth = () => {

    const dispatch = useDispatch();

    async function handleRegister({ email, contact, password, fullname, isSellter = false }) {
        const data = await register({ email, contact, password, fullname, isSellter })

        dispatch(setUser(data.user))
    }

    return { handleRegister }
}