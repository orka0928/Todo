import { alertModalCls, alertModal, addCard, todoBox, percent, countTodo } from "./variables.js";

const getLocalStorage = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setLocalStorage = () => localStorage.setItem("todo", JSON.stringify(todos));
export const todos = getLocalStorage("todo");
const createHtml = function ({ id, main, sub, start, deadline, status }) {
    const todoHtml =
        // prettier-ignore
        `<div class="todo-card card--layout" data-id="${id}" data-status="${status}">
            <select class="todo-card__select">
                <option value="yet">未着手</option>
                <option value="in-progress">進行中</option>
                <option value="done">完了</option>
            </select>
            <div class="todos">
                <h3 class="todos-main">${main}</h3>
                <h5 class="todos-sub">${sub}</h5>
                <p>開始&nbsp;:&nbsp;<span class="todos-start">${start}</span></p>
                <p>期限&nbsp;:&nbsp;<span class="todos-deadline">${deadline}</span> </p>  
            </div>
            <div class="todo-card__actions">
                <button type="button" class="todo-actionBtn">・・・</button>
                <div class="todo-edits hidden">
                    <button type="button" class="todo-edits__close">閉じる</button>
                    <button type="button" class="todo-edits__delete">削除</button>
                    <button type="button" class="todo-edits__edit">編集</button>
                </div>
        </div>
        </div>`;
    return todoHtml;
};
////////////
const modalAlert = function (message) {
    const html = `<p class="alert-message">${message}</p>`;
    alertModalCls.insertAdjacentHTML("afterend", html);
};
const modalAlertDisplay = function (message) {
    modalAlert(message);
    alertModal.classList.remove("hidden");
};
const setOptionSelected = function () {
    const cards = document.querySelectorAll(".todo-card");
    cards.forEach(function (card) {
        const value = card.querySelector(`option[value='${card.dataset.status}']`);
        value.setAttribute("selected", "");
    });
};
const changeBackroundColor = function (target, node) {
    let backGroundColor;
    const status = target;
    if (status === "in-progress") {
        backGroundColor = "#a5d8ff";
    } else if (status === "done") {
        backGroundColor = "#c3fae8";
    } else {
        backGroundColor = "#fff";
    }
    node.style.backgroundColor = backGroundColor;
};
const setBackgoundColor = function () {
    const cards = document.querySelectorAll(".todo-card");
    cards.forEach(function (card) {
        changeBackroundColor(card.dataset.status, card);
    });
};
const render = function (obj) {
    const html = createHtml(obj);
    addCard.insertAdjacentHTML("afterend", html);
};
const culcPerce = function () {
    if (todos.length == 0) return;
    const done = todos.filter((todo) => todo.status == "done");
    const result = done.length / todos.length;
    const percentage = new Intl.NumberFormat("ja-JP", {
        style: "percent",
        maximumFractionDigits: 1,
    });
    percent.textContent = `${percentage.format(result)}`;
};

const displayTodoCount = function () {
    const todosLength = todos.length;
    const done = todos.filter((todo) => todo.status == "done");
    countTodo.textContent = `${todosLength}個中 ${done.length}完了`;
};

export const renderTodos = function (todos) {
    for (const todo of todos) {
        render(todo);
    }
    setBackgoundColor();
    setOptionSelected();
    culcPerce();
    displayTodoCount();
};
const search = function (id) {
    return todos.findIndex((obj) => obj.id === id);
};

export const changeSelectColor = function (e) {
    if (e.target.classList.contains("todo-card__select")) {
        const card = e.target.closest(".todo-card");
        changeBackroundColor(e.target.value, card);
        card.dataset.status = e.target.value;
        const id = card.dataset.id;
        const result = search(id);
        todos[result].status = e.target.value;
        setLocalStorage();
        culcPerce();
        displayTodoCount();
    }
};
const createNewTodo = function () {
    const id = crypto.randomUUID();
    const newMain = document.querySelector(".input--main").value;
    const newSub = document.querySelector(".input--sub").value;
    const newStart = document.querySelector(".input--start").value;
    const newDeadline = document.querySelector(".input--deadline").value;

    if (!newMain) {
        modalAlertDisplay("Mainは必ず入力してください");
        return;
    } else {
        const newObj = {
            id: id,
            main: newMain,
            sub: newSub,
            start: newStart,
            deadline: newDeadline,
            status: "yet",
        };
        return newObj;
    }
};
const valueClear = function () {
    let newMain = document.querySelector(".input--main");
    let newSub = document.querySelector(".input--sub");
    let newStart = document.querySelector(".input--start");
    let newDeadline = document.querySelector(".input--deadline");
    newMain.value = newSub.value = newStart.value = newDeadline.value = "";
};
const pushTodo = function (todo) {
    todos.push(todo);
};
const saveAndRenderTodos = function (todos) {
    setLocalStorage();
    removeChild();
    renderTodos(todos);
};
export const setNewTodoToLocal = function () {
    const todo = createNewTodo();
    if (!todo) return;
    pushTodo(todo);
    saveAndRenderTodos(todos);
    valueClear();
};
export const deleteTodo = function (e) {
    if (e.target.classList.contains("todo-edits__delete")) {
        const index = search(e.target.closest(".todo-card").dataset.id);
        todos.splice(index, 1);
        saveAndRenderTodos(todos);
    }
};
export const fil = function (value) {
    return getLocalStorage("todo").filter((todo) => todo.status === value);
};
export const removeChild = function () {
    const cards = document.querySelectorAll(".todo-card");
    cards.forEach((card) => todoBox.removeChild(card));
};

export const displayEdits = function (e) {
    if (
        e.target.classList.contains("todo-actionBtn") ||
        e.target.classList.contains("todo-edits__close")
    ) {
        const card = e.target.closest(".todo-card");
        const actionBtn = card.querySelector(".todo-actionBtn");
        const edits = card.querySelector(".todo-edits");
        // if (!actionBtn.classList.contains("hidden")) {
        //     actionBtn.classList.add("hidden");
        // } else {
        //     actionBtn.classList.remove("hidden");
        // }
        actionBtn.classList.toggle("hidden");
        edits.classList.toggle("hidden");
    }
};

export const editModalDisplay = function (e) {
    if (e.target.classList.contains("todo-edits__edit")) {
        const card = e.target.closest(".todo-card");
        const id = card.dataset.id;
        const main = card.querySelector(".todos-main");
        const sub = card.querySelector(".todos-sub");
        const start = card.querySelector(".todos-start");
        const deadline = card.querySelector(".todos-deadline");
        const editModal =
            //prettier ignore
            //後でcloseボタンのクラス整理
            `
        <div class="edit-modal" data-todoid="${id}">
            <button type="button" class="todo-modal--close edit-close">&times;</button>
            <div class="input">
                <input type="text" class="input--main edit-modal--main" value=${main.textContent}>
                <input type="text" class="input--sub edit-modal--sub" value=${sub.textContent}>
                <input type="date" class="input--start edit-modal--start" value=${start.textContent}>
                <input type="date" class="input--deadline edit-modal--deadline" value=${deadline.textContent}>
            </div>
            <button type="button" class="edit-modal__update">更新</button>
        </div>
       `;
        todoBox.insertAdjacentHTML("afterbegin", editModal);
    }
};
export const updateTodo = function (e) {
    if (e.target.classList.contains("edit-modal__update")) {
        const modal = e.target.closest(".edit-modal");
        const id = modal.dataset.todoid;
        let main = modal.querySelector(".edit-modal--main").value;
        let sub = modal.querySelector(".edit-modal--sub").value;
        let start = modal.querySelector(".edit-modal--start").value;
        let deadline = modal.querySelector(".edit-modal--deadline").value;
        let updateTodoObj = {
            main: main,
            sub: sub,
            start: start,
            deadline: deadline,
        };

        for (let i = 0; i < todos.length; i++) {
            if (todos[i].id == id) {
                todos[i] = Object.assign(todos[i], updateTodoObj);
                // 別の書き方
                // todos[i] = {
                //     ...todos[i],
                //     main: main,
                //     sub: sub,
                //     start: start,
                //     deadline: deadline,
                // };

                break;
            }
        }
        modal.remove();
        saveAndRenderTodos(todos);
    }
};
export const closeEdit = function (e) {
    if (e.target.classList.contains("edit-close")) {
        const modal = e.target.closest(".edit-modal");
        modal.remove();
    }
};
