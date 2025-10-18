import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "";
const API_ORIGIN = API_BASE.replace(/\/api$/, "");

const Container = styled.div`
  max-width: 600px;
  margin: auto;
  padding: 20px;
  background: white;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  border-radius: 10px;
`;

const Title = styled.h2`
  text-align: center;
  color: ${({ theme }) => theme.text_primary};
`;

const ProfileImage = styled.img`
  width: 128px;
  height: 128px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid ${({ theme }) => theme.primary};
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  margin: 8px 0;
  border: 1px solid ${({ theme }) => theme.text_secondary};
  border-radius: 5px;
`;

const Button = styled.button`
  width: 100%;
  padding: 10px;
  background-color: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  &:hover {
    background-color: ${({ theme }) => theme.secondary};
  }
`;

const Profile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const defaultAvatar = "/default-avatar.png";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_BASE}/user/profile`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("fittrack-app-token")}` },
        });
        setUser(res.data);
        setFormData({
          name: res.data.name || "",
          email: res.data.email || "",
          age: res.data.age || "",
          img: res.data.img || "",
        });
      } catch (err) {
        console.log("Profile Fetch Error:", err);
      }
    };
    fetchProfile();
  }, []);

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      age: user.age || "",
      img: user.img || "",
    });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("age", formData.age);
      if (selectedFile) {
        formDataToSend.append("img", selectedFile);
      }

      const res = await axios.put(`${API_BASE}/user/profile`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("fittrack-app-token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setUser(res.data);
      setIsEditing(false);
    } catch (err) {
      console.log("Update Profile Error:", err);
    }
  };

  return (
    <Container>
      <Title>Profile</Title>
      {!user ? (
        <p>Loading profile...</p>
      ) : isEditing ? (
        <form onSubmit={handleSubmit}>
          <div style={{ textAlign: "center" }}>
            <ProfileImage
              src={selectedFile ? URL.createObjectURL(selectedFile) : user.img ? `${API_ORIGIN}${user.img}` : defaultAvatar}
              alt="Profile"
            />
            <input type="file" name="img" accept="image/*" onChange={handleFileChange} style={{ marginTop: "10px" }} />
          </div>

          <label>Name</label>
          <Input type="text" name="name" value={formData.name} onChange={handleChange} />

          <label>Email</label>
          <Input type="email" name="email" value={formData.email} disabled />

          <label>Age</label>
          <Input type="number" name="age" value={formData.age} onChange={handleChange} />

          <Button type="submit">Save</Button>
          <Button type="button" onClick={handleCancel} style={{ backgroundColor: "gray" }}>Cancel</Button>
        </form>
      ) : (
        <div style={{ textAlign: "center" }}>
          <ProfileImage src={user.img ? `${API_ORIGIN}${user.img}` : defaultAvatar} alt="Profile" />
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Age:</strong> {user.age || "N/A"}</p>
          <Button onClick={handleEdit} style={{ marginTop: "10px" }}>Edit Profile</Button>
        </div>
      )}
    </Container>
  );
};

export default Profile;
