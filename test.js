const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.resolve(__dirname, 'military-tasks.html'), 'utf8');

const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    resources: 'usable'
});

const window = dom.window;
const document = window.document;

function runTests() {
    console.log("Running tests...");
    let passed = 0;
    let failed = 0;

    function assertEqual(actual, expected, message) {
        if (actual === expected) {
            console.log(`✅ PASS: ${message}`);
            passed++;
        } else {
            console.error(`❌ FAIL: ${message} (Expected '${expected}', got '${actual}')`);
            failed++;
        }
    }

    // Give scripts a moment to load and execute
    setTimeout(() => {
        // Test 1: Initial state (should be empty)
        let tasksInTable = document.querySelectorAll('#taskList tr');
        assertEqual(tasksInTable.length, 0, 'Table should be empty initially');

        // Test 2: Add a task
        document.getElementById('title').value = 'Test Task 1';
        document.getElementById('assignee').value = 'Sgt. John';
        document.getElementById('description').value = 'This is a test task';
        document.getElementById('priority').value = 'High';
        document.getElementById('status').value = 'Pending';

        document.getElementById('taskForm').dispatchEvent(new window.Event('submit', { cancelable: true }));

        tasksInTable = document.querySelectorAll('#taskList tr');
        assertEqual(tasksInTable.length, 1, 'Table should have 1 task after adding');
        assertEqual(tasksInTable[0].children[0].textContent, 'Test Task 1', 'Task title should match');
        assertEqual(tasksInTable[0].children[1].textContent, 'Sgt. John', 'Task assignee should match');
        assertEqual(tasksInTable[0].children[2].textContent, 'High', 'Task priority should match');

        // Test 3: Edit task
        const editBtn = tasksInTable[0].querySelector('.btn-edit');
        editBtn.click(); // load task into form

        document.getElementById('title').value = 'Test Task Updated';
        document.getElementById('status').value = 'In Progress';
        document.getElementById('taskForm').dispatchEvent(new window.Event('submit', { cancelable: true }));

        tasksInTable = document.querySelectorAll('#taskList tr');
        assertEqual(tasksInTable.length, 1, 'Table should still have 1 task after editing');
        assertEqual(tasksInTable[0].children[0].textContent, 'Test Task Updated', 'Task title should be updated');
        assertEqual(tasksInTable[0].children[3].textContent, 'In Progress', 'Task status should be updated');

        // Test 4: Delete task
        const deleteBtn = tasksInTable[0].querySelector('.btn-delete');
        deleteBtn.click();

        tasksInTable = document.querySelectorAll('#taskList tr');
        assertEqual(tasksInTable.length, 0, 'Table should be empty after deleting task');

        console.log(`\nTests finished: ${passed} passed, ${failed} failed.`);
        if (failed > 0) {
            process.exit(1);
        } else {
            process.exit(0);
        }
    }, 500);
}

dom.window.onload = runTests;
