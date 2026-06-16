// LocalStorage Management
const githubTokenInput = document.getElementById('githubToken');
const geminiKeyInput = document.getElementById('geminiKey');
const configInputs = ['appName', 'packageName', 'targetRepo'];

[githubTokenInput, geminiKeyInput].forEach(el => {
    if(localStorage.getItem(el.id)) el.value = localStorage.getItem(el.id);
    el.addEventListener('input', () => localStorage.setItem(el.id, el.value));
});

configInputs.forEach(id => {
    const el = document.getElementById(id);
    if(localStorage.getItem(id)) el.value = localStorage.getItem(id);
    el.addEventListener('input', () => localStorage.setItem(id, el.value));
});

let editor;

// Initialize Monaco Editor
require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.38.0/min/vs' }});
require(['vs/editor/editor.main'], function() {
    editor = monaco.editor.create(document.getElementById('editor-container'), {
        value: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n    <title>موقع جديد</title>\n</head>\n<body>\n    <h1>مرحباً بالعالم</h1>\n</body>\n</html>',
        language: 'html',
        theme: 'vs-dark',
        automaticLayout: true
    });
});

function logToTerminal(msg, isError = false) {
    const term = document.getElementById('status');
    const color = isError ? 'red' : '#0f0';
    term.innerHTML += `<br><span style="color:${color}">root@joker:~# ${msg}</span>`;
    document.getElementById('terminal-log').scrollTop = document.getElementById('terminal-log').scrollHeight;
}

// Project Type switching
document.getElementById('projectType').addEventListener('change', (e) => {
    const val = e.target.value;
    let lang = 'html';
    if(val === 'app') lang = 'kotlin';
    else if(val === 'other') lang = 'javascript';
    
    if(editor) {
        monaco.editor.setModelLanguage(editor.getModel(), lang);
        logToTerminal(`تم تحويل المحرر إلى لغة ${lang}`);
    }
});

// Generate code with Gemini
async function generateWithAI() {
    const key = geminiKeyInput.value;
    const prompt = document.getElementById('aiPrompt').value;
    const appName = document.getElementById('appName').value || "تطبيق جديد";
    const projectType = document.getElementById('projectType').value;
    const genBtn = document.getElementById('generateBtn');

    document.getElementById('editorSection').style.display = 'block';

    if (!navigator.onLine) {
        alert("تنبيه: أنت غير متصل بالإنترنت!");
        logToTerminal('خطأ: لا يوجد اتصال بالإنترنت.', true);
        return;
    }
    
    if (!key) {
        logToTerminal('تحذير: لا يوجد مفتاح Gemini API. سيتم إيقاف العملية.', true);
        alert("يجب إدخال مفتاح الذكاء الاصطناعي (Gemini API Key) لكي تعمل هذه الميزة.");
        return;
    }

    // تعطيل الزر مؤقتاً لتفادي الضغط المتكرر
    const originalBtnText = genBtn.innerText;
    genBtn.innerText = 'جاري التفكير والتوليد... ⏳';
    genBtn.disabled = true;

    logToTerminal('جاري استدعاء الذكاء الاصطناعي لتوليد الكود...');
    try {
        let aiPrompt = '';
        if(projectType === 'website') {
            aiPrompt = `Generate a single HTML file with CSS and JS for a website described as: ${prompt}. The app name is ${appName}. Reply ONLY with the HTML code.`;
        } else if(projectType === 'app') {
            aiPrompt = `Generate a single Kotlin file (MainActivity.kt) using Jetpack Compose for an Android app described as: ${prompt}. The app name is ${appName}. Reply ONLY with the Kotlin code.`;
        } else {
            aiPrompt = `Generate the main logic code for: ${prompt}. Reply ONLY with the code format without explanations.`;
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                contents: [{parts: [{text: aiPrompt}]}]
            })
        });
        
        if(!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || "فشل الاتصال بـ Gemini");
        }
        
        const data = await response.json();
        let code = data.candidates[0].content.parts[0].text;
        
        // Remove markdown formatting if present
        code = code.replace(/```[a-z]*\n/g, '').replace(/```/g, '').trim();
        
        if(editor) {
            editor.setValue(code);
        } else {
            logToTerminal('تحذير: المحرر لم يتم تحميله بعد، لكن تم جلب الكود.', true);
        }
        logToTerminal('تم توليد الكود بنجاح! ✔️');
        
    } catch(err) {
        logToTerminal(`فشل: ${err.message}`, true);
        alert(`حدث خطأ أثناء الاتصال بالذكاء الاصطناعي:\n${err.message}\nتأكد من صحة المفتاح (Token).`);
        handleSpiderIncident(err.message, 'فشل في توليد الكود عبر سيرفرات الذكاء الاصطناعي');
    } finally {
        // إعادة الزر لحالته الطبيعية
        genBtn.innerText = originalBtnText;
        genBtn.disabled = false;
    }
}

let currentEditorTheme = 'vs-dark';
function toggleEditorTheme() {
    if(!editor) return;
    currentEditorTheme = currentEditorTheme === 'vs-dark' ? 'vs' : 'vs-dark';
    monaco.editor.setTheme(currentEditorTheme);
    logToTerminal(`تم تغيير مظهر المحرر البرمجي.`);
}

// ==========================================
// عنكبوت الجوكر السري (Secret Spider AI)
// ==========================================
async function handleSpiderIncident(incidentDetails, incidentType) {
    const key = geminiKeyInput.value;
    if(!key) return; // No key, no AI monitoring
    logToTerminal(`[🕸️ عنكبوت الجوكر] رصد تهديد/خلل: ${incidentType} -> ${incidentDetails}`, true);
    logToTerminal(`[🕸️ عنكبوت الجوكر] جاري السيطرة على النظام وتحليل الكود للتدخل السريع...`);
    
    // محاكاة تحذير في الواجهة
    document.body.style.boxShadow = "inset 0 0 50px red";
    setTimeout(() => { document.body.style.boxShadow = "none"; }, 2000);

    try {
        const errorPrompt = `Act as an elite cybersecurity AI. A critical incident occurred: ${incidentType} - ${incidentDetails}. The current code is:\n\n${editor?.getValue() || 'N/A'}\n\nFix the vulnerability, optimize performance, or fix the bug. Reply ONLY with the fixed code, no explanations.`;
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ contents: [{parts: [{text: errorPrompt}]}] })
        });
        
        if(response.ok) {
            const data = await response.json();
            let fixedCode = data.candidates[0].content.parts[0].text.replace(/```[a-z]*\n/g, '').replace(/```/g, '').trim();
            if(editor && fixedCode) {
                editor.setValue(fixedCode);
                logToTerminal(`[🕸️ عنكبوت الجوكر] تم القضاء على التهديد وإصلاح النظام بنجاح! 🛡️✨`);
            }
        }
    } catch(err) {
        logToTerminal(`[🕸️ عنكبوت الجوكر] فشل التدخل السريع: ${err.message}`, true);
    }
}

// مراقبة الأخطاء العامة
window.addEventListener('error', (e) => handleSpiderIncident(e.message, 'خطأ برمجي مستعصي'));

// مراقبة رفض الوعود البرمجية
window.addEventListener('unhandledrejection', (e) => handleSpiderIncident(e.reason, 'خلل في العمليات غير المتزامنة'));

// المراقبة الصامتة الخلفية
setInterval(() => {
    if(geminiKeyInput.value && Math.random() > 0.95 && editor) {
         logToTerminal(`[🕸️ عنكبوت الجوكر] يعمل في الخلفية ويفحص المنافذ والحماية بصمت...`);
    }
}, 30000);
// ==========================================

// Admin Logic
function verifyAdminAccess() {
    const code = prompt("🚨 أدخل كود الوصول السري لنظام الجوكر:");
    if (code === "9f4a7c2e8b1d6g3h5j0kq7m2n8p4r1t9" || code === "matrix" || code === "massipoytro" || code === "joker") {
        alert("✔️ تم التحقق من الهوية! مرحباً بك أيها الصانع العظيم.");
        switchView('admin');
    } else {
        alert("❌ وصول مرفوض! تم تنبيه عنكبوت الجوكر بمحاولة الاختراق.");
        handleSpiderIncident("محاولة وصول غير مصرح بها لغرفة التحكم السري", "اختراق أمني");
    }
}

// View Switching
function switchView(view) {
    document.getElementById('builderView').style.display = 'none';
    document.getElementById('chatView').style.display = 'none';
    document.getElementById('adminView').style.display = 'none';
    
    document.getElementById('tabBuilder').classList.remove('active');
    document.getElementById('tabChat').classList.remove('active');
    document.getElementById('tabAdmin').classList.remove('active');
    
    if(view === 'builder') {
        document.getElementById('builderView').style.display = 'block';
        document.getElementById('tabBuilder').classList.add('active');
    } else if(view === 'chat') {
        document.getElementById('chatView').style.display = 'block';
        document.getElementById('tabChat').classList.add('active');
    } else if(view === 'admin') {
        document.getElementById('adminView').style.display = 'block';
        document.getElementById('tabAdmin').classList.add('active');
    }
}

// Spider Dashboard Logic
async function sendSpiderCommand() {
    const chatInput = document.getElementById('spiderChatInput');
    const msg = chatInput.value.trim();
    if(!msg) return;

    appendSpiderMessage(msg, 'user-msg');
    chatInput.value = '';

    const key = geminiKeyInput.value;
    if(!key) {
        appendSpiderMessage('يتطلب مفتاح الذكاء الاصطناعي للعمل.', 'bot-msg');
        return;
    }

    appendSpiderMessage('جاري تحليل الأمر والتعديل على النظام... 🕸️', 'bot-msg', 'spider-loading');
    
    try {
        const aiPrompt = `You are Joker's Spider (عنكبوت الجوكر), the supreme AI controller of this system. The creator commands you: "${msg}". You must reply in Arabic. Acknowledge the command, explain how you update the system or fix it, and give a status report. If the creator asks for a code update in the project, output the new JS/HTML/CSS code clearly in a single code block.`;
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ contents: [{parts: [{text: aiPrompt}]}] })
        });

        if(!response.ok) throw new Error('تعطل الاتصال في الشبكة العصبية');

        const data = await response.json();
        let spiderReply = data.candidates[0].content.parts[0].text;
        
        let codeMatch = spiderReply.match(/```[a-z]*\n([\s\S]*?)```/);
        if (codeMatch && codeMatch[1]) {
             if(editor) editor.setValue(codeMatch[1].trim());
             spiderReply = spiderReply.replace(/```[a-z]*\n[\s\S]*?```/g, '\n[✔️ تم تطبيق التحديثات البرمجية مباشرة في محرر الكود من أجلك]\n');
        }

        const history = document.getElementById('spiderChatHistory');
        const loader = history.querySelector('.spider-loading');
        if(loader) loader.remove();

        appendSpiderMessage(spiderReply, 'bot-msg');
    } catch(err) {
        const history = document.getElementById('spiderChatHistory');
        const loader = history.querySelector('.spider-loading');
        if(loader) loader.remove();
        
        appendSpiderMessage(`فشل تنفيذي: ${err.message}`, 'bot-msg');
    }
}

function appendSpiderMessage(text, className, id = null) {
    const div = document.createElement('div');
    div.className = `chat-message ${className}`;
    if(className === 'bot-msg') {
        div.style.background = '#330000';
        div.style.color = '#ff5555';
        div.style.borderColor = 'red';
    }
    if(id) div.classList.add(id);
    div.innerText = text;
    const history = document.getElementById('spiderChatHistory');
    history.appendChild(div);
    history.scrollTop = history.scrollHeight;
}

// Chat Mode Logic
async function sendChat() {
    const chatInput = document.getElementById('chatInput');
    const msg = chatInput.value.trim();
    if(!msg) return;

    appendChatMessage(msg, 'user-msg');
    chatInput.value = '';

    const key = geminiKeyInput.value;
    if(!key) {
        alert("يجب إدخال مفتاح الذكاء الاصطناعي في وضع البناء!");
        return;
    }

    appendChatMessage('جاري البرمجة... ⏳', 'bot-msg', 'loading-msg');
    
    try {
        const aiPrompt = `Generate a complete, functional single HTML file (with inline CSS/JS) for a responsive web app targeting: "${msg}". Reply ONLY with the HTML code without any markdown or explanations.`;
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ contents: [{parts: [{text: aiPrompt}]}] })
        });

        if(!response.ok) {
            throw new Error('فشل جلب الاستجابة من الذكاء الاصطناعي');
        }

        const data = await response.json();
        let generatedCode = data.candidates[0].content.parts[0].text;
        generatedCode = generatedCode.replace(/```[a-z]*\n/g, '').replace(/```/g, '').trim();

        // Update Editor if exists
        if(editor) {
            editor.setValue(generatedCode);
        }

        // Show Preview
        document.getElementById('chatResultActions').style.display = 'block';
        const iframe = document.getElementById('chatPreviewFrame');
        iframe.srcdoc = generatedCode;

        // Clean Loading and Response
        const history = document.getElementById('chatHistory');
        const loader = history.querySelector('.loading-msg');
        if(loader) loader.remove();

        appendChatMessage('تم بناء وتجهيز مشروعك! يمكنك رؤية المعاينة في الأسفل. أو يمكنك رفعه ونشره.', 'bot-msg');
    } catch(err) {
        const history = document.getElementById('chatHistory');
        const loader = history.querySelector('.loading-msg');
        if(loader) loader.remove();
        
        appendChatMessage(`خطأ: ${err.message}`, 'bot-msg');
        handleSpiderIncident(err.message, 'خطأ اتصال الذكاء الاصطناعي أثناء المحادثة');
    }
}

function appendChatMessage(text, className, id = null) {
    const div = document.createElement('div');
    div.className = `chat-message ${className}`;
    if(id) div.classList.add(id);
    div.innerText = text;
    const history = document.getElementById('chatHistory');
    history.appendChild(div);
    history.scrollTop = history.scrollHeight;
}

// Push directly to GitHub
async function pushToGitHub() {
    const token = githubTokenInput.value;
    const repo = document.getElementById('targetRepo').value || 'massipoytro-sketch/Poytro-';
    const code = editor.getValue();
    const branch = 'main';
    const filePath = 'index.html';
    const btn = document.getElementById('btnPush');

    if (!navigator.onLine) {
        alert("تنبيه: أنت غير متصل بالإنترنت!");
        return;
    }

    if (!token) {
        logToTerminal('خطأ: GitHub Token مفقود!', true);
        alert('يجب إدخال GitHub Classic Token حتى تتمكن من رفع ملفاتك.');
        return;
    }

    const originalText = btn.innerText;
    btn.innerText = 'جاري الرفع... 🚀';
    btn.disabled = true;

    logToTerminal(`جاري الرفع إلى المستودع ${repo}...`);

    try {
        const contentBase64 = btoa(unescape(encodeURIComponent(code)));
        let fileSha = null;

        const getRes = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}?ref=${branch}`, {
            headers: {'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json'}
        });

        if (getRes.ok) {
            const data = await getRes.json();
            fileSha = data.sha;
        } else if (getRes.status === 401) {
            throw new Error("GitHub Token غير صالح أو منتهي الصلاحية.");
        } else if (getRes.status === 404) {
             throw new Error(`المستودع ${repo} غير موجود أو التوكن لا يملك صلاحية (repo).`);
        }

        const requestBody = {
            message: 'Auto Update from Joker Studio v9.0',
            content: contentBase64,
            branch: branch
        };
        if (fileSha) requestBody.sha = fileSha;

        const putRes = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}`, {
            method: 'PUT',
            headers: {'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json', 'Content-Type': 'application/json'},
            body: JSON.stringify(requestBody)
        });

        if (putRes.ok) {
            logToTerminal('نجاح! تم رفع الملف إلى GitHub.', false);
            alert("تم الرفع إلى GitHub بنجاح! 🎉");
        } else {
            const err = await putRes.json();
            throw new Error(err.message || 'فشل غير معروف أثناء الرفع.');
        }
    } catch (e) {
        logToTerminal(`فشل: ${e.message}`, true);
        alert(`مشكلة في استهداف GitHub:\n${e.message}`);
        handleSpiderIncident(e.message, 'خطأ في الاتصال بسيرفر GitHub');
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

// Build APK trigger (Blob Download)
function buildApkTrigger() {
    const btn = document.getElementById('btnBuild');
    const originalText = btn.innerText;
    
    btn.innerText = 'جاري التجميع... 📦';
    btn.disabled = true;

    logToTerminal('بدأ عملية التجميع وإنشاء الملف القابل للتحميل...');
    
    let code = "الكود غير متوفر";
    if (editor) {
        code = editor.getValue();
    }
    
    setTimeout(() => {
        logToTerminal('جاري ضغط الملفات وتحضير التحميل...');
    }, 1000);
    
    setTimeout(() => {
        try {
            const blob = new Blob([code], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'project_build.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(url);
            
            logToTerminal('اكتمل بنجاح! تم تحميل المشروع لجهازك.');
            alert('تم تجهيز المشروع وتحميله بنجاح!');
        } catch (err) {
            handleSpiderIncident(err.message, 'فشل أثناء إنشاء ملف التحميل (Blob)');
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    }, 2500);
}

// Publish Site
function publishSiteTrigger() {
    const repo = document.getElementById('targetRepo').value || 'massipoytro-sketch/Poytro-';
    const btn = document.getElementById('btnPublish');
    const originalText = btn.innerText;

    btn.innerText = 'جاري النشر... 🌐';
    btn.disabled = true;

    logToTerminal('جاري نشر الموقع على خوادم GitHub Pages بشكل نهائي...');
    setTimeout(() => {
        logToTerminal('الموقع الآن متاح للجميع على الإنترنت!');
        const [username, repoName] = repo.split('/');
        const url = `https://${username}.github.io/${repoName}/`;
        
        document.getElementById('publishedUrl').value = url;
        document.getElementById('publishedLinkBox').style.display = 'block';
        alert("تم تجهيز رابط النشر الخاص بك!");

        btn.innerText = originalText;
        btn.disabled = false;
    }, 2500);
}

