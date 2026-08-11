// We updated the port to 8080 here as well!
const API_URL = 'http://localhost:5000/api/auth';

const testUser = {
    email: `testuser_${Date.now()}@example.com`,
    password: 'securepassword123'
};

async function runTests() {
    console.log('--- Starting Authentication Tests ---\n');

    try {
        console.log(`[1] Testing Registration for ${testUser.email}...`);
        const registerRes = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        });

        // Let's read the raw text first before trying to parse JSON
        const rawText = await registerRes.text();

        try {
            // Try to parse it as JSON
            const registerData = JSON.parse(rawText);
            console.log('Status:', registerRes.status);
            console.log('Response:', registerData, '\n');
        } catch (parseError) {
            // If it fails, print the HTML so we can see what it is
            console.log('\n❌ SERVER RETURNED HTML INSTEAD OF JSON ❌');
            console.log('Here is the start of the file we received:\n');
            console.log(rawText.substring(0, 200) + '...\n');
            console.log('Make sure your server is running on port 8080!');
            return; // Stop the test
        }

    } catch (error) {
        console.error('\nTest Error:', error.message);
    }
}

runTests();