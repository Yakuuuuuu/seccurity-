import axios from "axios";
import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";

const User = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const token = localStorage.getItem("token"); // Get token from localStorage

                const response = await axios.get("http://localhost:3000/api/v1/customer/getAllCustomers", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });