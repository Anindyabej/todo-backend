import express from "express";
import crypto from "node:crypto";
import fs from "node:fs/promises";

const app = express();
const PORT = 5050;
app.use(express.json());

app.get("/", (req, res) => {
    res.send("hello")
})

async function getTodosFromFile() {
    let data = [];
    try {
        let raw = await fs.readFile("todos.json", "utf8");
        data = JSON.parse(raw) || []
    } catch (error) {
        if (error.code === "ENOENT"); {
            await fs.writeFile("todos.json", "[]")
        }
    }
    return data;
}

//create todo api
app.post("/todos", async (req, res) => {
    const { title, description } = req.body || {};

    if (!title?.trim()) {
        return res.status(400).json({
            success: false,
            message: "Title id required"
        })
    }
    if (!description?.trim()) {
        return res.status(400).json({
            success: false,
            message: "Description id required"
        })
    }

    let newTodo = {
        id: crypto.randomUUID(),
        title,
        description,
        isCompleted: false,
        createdAt: Date.now()
    }

    let data = await getTodosFromFile();
    data.push(newTodo);

    await fs.writeFile("todos.json", JSON.stringify(data, null, 2));

    res.status(201).json({ success: true, message: "Todo created successfully", data: newTodo });

})

//get all todos api
app.get("/todos", async (req, res) => {
    let data = await getTodosFromFile();
    res.status(200).json({ success: true, message: "Todos fetched successfully", data })
})

//get single todo
app.get("/todos/:id", async (req, res) => {
    const { id } = req.params;
    const todos = await getTodosFromFile();

    const todo = todos.find(todo => todo.id === id)
    if (!todo) {
        return res.status(404).json({ success: false, message: "Todo not fuound" })
    }

    return res.status(200).json({ success: true, message: "Todo fetched successfully", data: todo })
})

//update todo
app.patch("/todos/:id", async (req, res) => {
    const { id } = req.params;
    const { title, description, isCompleted } = req.body || {};

    const todos = await getTodosFromFile();

    const updateTodo = todos.find(todo => todo.id === id)
    if (!updateTodo) {
        return res.status(404).json({ success: false, message: "Todo not fuound" })
    }

    if (title?.trim()) {
        updateTodo.title = title;
    }
    if (description?.trim()) {
        updateTodo.description = description;
    }
    if (typeof isCompleted === "boolean") {
        updateTodo.isCompleted = isCompleted;
    }

    // todos.map((todo) => {
    //     if (todo.id === id) {
    //         return updateTodo;
    //     }
    //     return todo;
    // })
    await fs.writeFile("todos.json", JSON.stringify(todos, null, 2));
    return res.status(200).json({ success: true, message: "Todo updated successfully", data: updateTodo })
})

//delete todo
app.delete("/todos/:id", async (req, res) => {
    const { id } = req.params;
    let todos = await getTodosFromFile();

    const deleteTodo = todos.find(todo => todo.id === id)
    if (!deleteTodo) {
        return res.status(404).json({ success: false, message: "Todo not fuound" })
    }
    todos = todos.filter((todo) => {
        if (todo.id !== id) {
            return todo;
        }
    })
    await fs.writeFile("todos.json", JSON.stringify(todos, null, 2));
    res.status(200).json({ success: true, message: "Todo deleted successfully" })
})

app.listen(PORT, () => {
    console.log("Server started form port :", PORT);
})