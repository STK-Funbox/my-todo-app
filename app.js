// DOM 요소 가져오기
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskContainer = document.querySelector('.task-container');

// 할 일 목록을 저장할 배열 (상태)
let todos = [];

// 화면에 할 일 목록을 렌더링하는 함수
const renderTodos = () => {
    // 컨테이너 초기화
    taskContainer.innerHTML = '';

    // todos 배열의 각 항목에 대해 HTML 요소를 생성
    todos.forEach(todo => {
        const taskItem = document.createElement('div');
        taskItem.classList.add('task-item');
        // 데이터 ID를 설정하여 DOM 요소와 상태를 연결
        taskItem.dataset.id = todo.id;

        if (todo.completed) {
            taskItem.classList.add('completed');
        }

        const taskTextSpan = document.createElement('span');
        taskTextSpan.textContent = todo.text;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '삭제';
        deleteBtn.classList.add('delete-btn');

        taskItem.appendChild(taskTextSpan);
        taskItem.appendChild(deleteBtn);
        taskContainer.appendChild(taskItem);
    });
};

// 할 일 추가 함수
const addTask = async () => {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    try {
        const response = await fetch('http://localhost:3000/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ task: taskText }), // 서버는 'task' 키를 기대합니다.
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const newTodoFromServer = await response.json();
        
        // 서버에서 받은 새 할 일을 클라이언트 형식에 맞게 변환하여 todos 배열에 추가
        todos.push({
            id: newTodoFromServer.id,
            text: newTodoFromServer.task,
            completed: newTodoFromServer.completed
        });

        taskInput.value = '';
        renderTodos();

    } catch (error) {
        console.error('할 일을 추가하는 중 오류가 발생했습니다:', error);
    }
};

// 할 일 삭제 또는 완료 상태 변경 함수
const handleTaskClick = async (event) => {
    const taskItem = event.target.closest('.task-item');
    if (!taskItem) return;

    const todoId = Number(taskItem.dataset.id);
    const todo = todos.find(t => t.id === todoId);
    if (!todo) return;

    // 삭제 버튼 클릭 시
    if (event.target.classList.contains('delete-btn')) {
        try {
            const response = await fetch(`http://localhost:3000/api/todos/${todoId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            todos = todos.filter(t => t.id !== todoId);
            renderTodos();

        } catch (error) {
            console.error('할 일을 삭제하는 중 오류가 발생했습니다:', error);
        }
    } 
    // 그 외 항목 클릭 시 (완료 토글)
    else {
        try {
            const response = await fetch(`http://localhost:3000/api/todos/${todoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed: !todo.completed }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const updatedTodo = await response.json();
            
            // 로컬 데이터 업데이트
            todo.completed = updatedTodo.completed;
            renderTodos();

        } catch (error) {
            console.error('할 일 상태를 업데이트하는 중 오류가 발생했습니다:', error);
        }
    }
};

// 초기화 함수 (서버에서 데이터 불러오기)
const init = async () => {
    try {
        const response = await fetch('http://localhost:3000/api/todos');
        const fetchedTodos = await response.json();
        // 서버 데이터 형식(task)을 클라이언트 형식(text)으로 변환
        todos = fetchedTodos.map(todo => ({
            id: todo.id,
            text: todo.task,
            completed: todo.completed
        }));
        renderTodos();
    } catch (error) {
        console.error('할 일 목록을 불러오는 중 오류가 발생했습니다:', error);
    }
};

// 이벤트 리스너 등록
addTaskBtn.addEventListener('click', addTask);
taskContainer.addEventListener('click', handleTaskClick);

// 엔터 키로도 할 일 추가
taskInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

// 페이지 로드 시 초기화 함수 실행
init();
