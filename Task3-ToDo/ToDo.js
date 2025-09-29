function todo() {
  var data = document.querySelector(".data");
  var input = document.querySelector(".input-data");
  var inputN = document.querySelector(".inputn");
  var inputdata = "";
  var editId = null;

  window.onload = () => {
    console.log("Page loaded - run once like useEffect []");
    // fetchData();
    getbackData();
  };

  todoData = (todo) => {
    data.innerHTML = "";
    todo.forEach((todo) => {
      const itemDiv = document.createElement("div");
      itemDiv.classList.add("todo-item");
      const btndiv = document.createElement("div");
      btndiv.classList.add("btn");

      const newData = document.createElement("p");
      newData.textContent = todo.list;

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Remove";
      deleteBtn.onclick = () => {
        fetch(`http://localhost:1003/remove/${todo._id}`, {
          method: "DELETE",
        })
          .then((res) => {
            return res.json();
          })
          .then((result) => {
            // todoData(result.data);
            getbackData();
          })
          .catch((err) => {
            console.log("Error:", err);
          });
      };

      const editbtn = document.createElement("button");
      editbtn.textContent = "Edit";

      editbtn.onclick = () => {
        input.value = todo.list;
        inputdata = todo.list;
        editId = todo._id;
      };
      const checkbtn = document.createElement("input");
      checkbtn.type = "checkbox";
      checkbtn.addEventListener("change", (e) => {
        if (e.target.checked) {
          itemDiv.style.boxShadow = "0px 0px 10px green";
        } else {
          itemDiv.style.boxShadow = "0px 0px 10px black";
        }
      });

      itemDiv.appendChild(newData);
      btndiv.appendChild(deleteBtn);
      btndiv.appendChild(editbtn);
      btndiv.appendChild(checkbtn);
      itemDiv.appendChild(btndiv);
      data.appendChild(itemDiv);

      console.log(todo.list);
    });
  };

  addData = () => {
    inputdata = input.value;

    if (inputdata.trim() === "") return;
    if (editId) {
      fetch(`http://localhost:1003/update/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ list: inputdata }),
      })
        .then((res) => {
          return res.json();
        })
        .then((result) => {
          //   console.log("data sended", data);
          //   todoData(result.data);
          getbackData();
          editId = null;
        })
        .catch((err) => {
          console.log("Error", err);
        });
    } else {
      fetch("http://localhost:1003/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ list: inputdata }),
      })
        .then((res) => {
          return res.json();
        })
        .then((result) => {
          //   console.log("data sended", data);
          //   todoData(result.data);
          getbackData();
        })
        .catch((err) => {
          console.log("Error", err);
        });
    }

    input.value = "";
  };

  getbackData = () => {
    fetch("http://localhost:1003/getdata")
      .then((res) => {
        return res.json();
      })
      .then((result) => {
        // let data = result.data.map((item, index) => {
        //   return item.list;
        // });
        console.log(result.data);
        todoData(result.data);
      })
      .catch((err) => {
        console.log("error", err);
      });
  };

  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addData();
      }
    });
  }
}

function reg() {
  const formName = document.getElementById("form-name");
  const namei = document.getElementById("name");
  const emaili = document.getElementById("email");
  const passwordi = document.getElementById("password");
  const btnChange = document.getElementById("btn-change");
  const toggleChange = document.getElementById("toggle-change");

  let isLoginMode = false;

  toggleChange.addEventListener("click", () => {
    isLoginMode = !isLoginMode;
    if (isLoginMode) {
      formName.textContent = "User Login";
      btnChange.textContent = "Login";
      namei.style.display = "none";
      toggleChange.textContent = "Sign Up";
    } else {
      formName.textContent = "User Register";
      btnChange.textContent = "Sign Up";
      namei.style.display = "block";
      toggleChange.textContent = "Login";
    }
  });

  var fdata = document.querySelector(".login-form");
  if (!fdata) {
    console.log("no data");
    return;
  }
  fdata.addEventListener("submit", (e) => {
    e.preventDefault();
    let uname = document.querySelector("#name").value;
    let upassword = document.querySelector("#password").value;
    let uemail = document.querySelector("#email").value;
    if (!isLoginMode) {
      fetch("http://localhost:1003/userdata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: uname,
          email: uemail,
          password: upassword,
        }),
      })
        .then((res) => {
          return res.json();
        })
        .then((result) => {
          console.log("data sended", result);
          namei.value = "";
          emaili.value = "";
          passwordi.value = "";

          isLoginMode = true;
          formName.textContent = "User Login";
          btnChange.textContent = "Login";
          namei.style.display = "none";
          toggleChange.textContent = "Sign Up";
        })
        .catch((err) => {
          console.log("Error", err);
        });
    } else {
      fetch("http://localhost:1003/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: uemail,
          password: upassword,
        }),
      })
        .then((res) => {
          return res.json();
        })
        .then((result) => {
          console.log(result);

          if (result.success === true) {
            alert("Login Successful");
            localStorage.setItem("token", result.token);
            emaili.value = "";
            passwordi.value = "";
            window.location.href = "ToDo.html";
          } else {
            alert("user not found");
          }
        })
        .catch((err) => {
          console.log("error", err);
        });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
 if (document.querySelector(".login-form")) {
   reg();
 }
 if (document.querySelector(".data")) {
   todo();
 }

});
