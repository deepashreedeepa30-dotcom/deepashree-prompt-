// Global Variables
let students = [];
let editingId = null;

// DOM Elements
const form = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const courseInput = document.getElementById("course");
const semesterInput = document.getElementById("semester");
const addressInput = document.getElementById("address");
const searchInput = document.getElementById("searchInput");
const studentsTable = document.getElementById("studentsTable");
const messageDiv = document.getElementById("message");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const clearBtn = document.getElementById("clearBtn");

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  // Wait for supabaseInstance to be ready
  waitForSupabase().then(() => {
    loadStudents();
    form.addEventListener("submit", handleFormSubmit);
    clearBtn.addEventListener("click", clearForm);
    searchInput.addEventListener("input", handleSearch);
  });
});

// Wait for Supabase to initialize
async function waitForSupabase() {
  return new Promise((resolve) => {
    const checkSupabase = setInterval(() => {
      if (window.supabaseInstance !== null) {
        clearInterval(checkSupabase);
        resolve();
      }
    }, 50);
  });
}

// Validation Functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone.replace(/\D/g, ""));
}

function validateForm() {
  const studentId = studentIdInput.value.trim();
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const course = courseInput.value.trim();
  const semester = semesterInput.value;
  const address = addressInput.value.trim();

  if (!studentId) {
    showMessage("Student ID is required", "error");
    return false;
  }

  if (!fullName) {
    showMessage("Full Name is required", "error");
    return false;
  }

  if (!email) {
    showMessage("Email is required", "error");
    return false;
  }

  if (!validateEmail(email)) {
    showMessage("Invalid email format", "error");
    return false;
  }

  if (!phone) {
    showMessage("Phone number is required", "error");
    return false;
  }

  if (!validatePhone(phone)) {
    showMessage("Phone number must be 10 digits", "error");
    return false;
  }

  if (!course) {
    showMessage("Course is required", "error");
    return false;
  }

  if (!semester) {
    showMessage("Semester is required", "error");
    return false;
  }

  if (!address) {
    showMessage("Address is required", "error");
    return false;
  }

  return true;
}

// Load Students from Supabase
async function loadStudents() {
  try {
    const { data, error } = await window.supabaseInstance.getAll();

    if (error) {
      showMessage("Error loading students: " + error.message, "error");
      return;
    }

    students = data || [];
    displayStudents(students);
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}

// Display Students in Table
function displayStudents(studentsList) {
  const tbody = studentsTable.querySelector("tbody");
  tbody.innerHTML = "";

  if (studentsList.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="9" style="text-align: center; padding: 20px; color: #999;">No students found</td></tr>';
    return;
  }

  studentsList.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.student_id}</td>
      <td>${student.full_name}</td>
      <td>${student.email}</td>
      <td>${student.phone}</td>
      <td>${student.course}</td>
      <td>${student.semester}</td>
      <td>${student.address}</td>
      <td>${new Date(student.created_at).toLocaleDateString()}</td>
      <td>
        <button class="btn-edit" onclick="editStudent('${student.id}')">Edit</button>
        <button class="btn-delete" onclick="deleteStudent('${student.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Handle Form Submit (Add/Update)
async function handleFormSubmit(e) {
  e.preventDefault();

  if (!validateForm()) {
    return;
  }

  const studentData = {
    student_id: studentIdInput.value.trim(),
    full_name: fullNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    course: courseInput.value.trim(),
    semester: semesterInput.value,
    address: addressInput.value.trim(),
  };

  try {
    if (editingId) {
      // Update existing student
      const { error } = await window.supabaseInstance.update(editingId, studentData);

      if (error) {
        showMessage("Error updating student: " + error.message, "error");
        return;
      }

      showMessage("Student updated successfully!", "success");
    } else {
      // Add new student
      const { error } = await window.supabaseInstance.add(studentData);

      if (error) {
        showMessage("Error adding student: " + error.message, "error");
        return;
      }

      showMessage("Student added successfully!", "success");
    }

    clearForm();
    loadStudents();
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}

// Edit Student
async function editStudent(id) {
  const student = students.find((s) => s.id === id);
  if (!student) return;

  studentIdInput.value = student.student_id;
  fullNameInput.value = student.full_name;
  emailInput.value = student.email;
  phoneInput.value = student.phone;
  courseInput.value = student.course;
  semesterInput.value = student.semester;
  addressInput.value = student.address;

  editingId = id;
  formTitle.textContent = "Update Student";
  submitBtn.textContent = "Update Student";
  studentIdInput.disabled = true;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete Student
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) {
    return;
  }

  try {
    const { error } = await window.supabaseInstance.delete(id);

    if (error) {
      showMessage("Error deleting student: " + error.message, "error");
      return;
    }

    showMessage("Student deleted successfully!", "success");
    loadStudents();
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}

// Clear Form
function clearForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = "Add New Student";
  submitBtn.textContent = "Add Student";
  studentIdInput.disabled = false;
  messageDiv.innerHTML = "";
}

// Search Students
function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase();

  if (!searchTerm) {
    displayStudents(students);
    return;
  }

  const filteredStudents = students.filter((student) => {
    return (
      student.student_id.toLowerCase().includes(searchTerm) ||
      student.full_name.toLowerCase().includes(searchTerm) ||
      student.email.toLowerCase().includes(searchTerm) ||
      student.phone.includes(searchTerm) ||
      student.course.toLowerCase().includes(searchTerm)
    );
  });

  displayStudents(filteredStudents);
}

// Show Message
function showMessage(message, type) {
  messageDiv.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  setTimeout(() => {
    messageDiv.innerHTML = "";
  }, 5000);
}
