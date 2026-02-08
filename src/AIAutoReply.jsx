import React, { useState } from 'react';
import { MessageCircle, Mail, Sparkles, Copy, Check, Settings } from 'lucide-react';
import './AIAutoReply.css';

export default function AIAutoReply() {
  const [activeTab, setActiveTab] = useState('whatsapp');
  const [message, setMessage] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState('professional');
  const [generatedReply, setGeneratedReply] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showSetup, setShowSetup] = useState(false);
  const [settings, setSettings] = useState({
    autoLength: 'medium',
    includeGreeting: true,
    includeSignature: true,
    yourName: 'Your Name'
  });

  const generateReply = async () => {
    if (!message.trim()) {
      alert('Please enter a message first!');
      return;
    }

    if (!apiKey.trim()) {
      alert('Please enter your Claude API key in Setup tab!');
      setShowSetup(true);
      return;
    }

    setIsGenerating(true);
    setGeneratedReply('');

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `Generate a ${tone} ${activeTab === 'whatsapp' ? 'WhatsApp message' : 'email'} reply.

Message: "${message}"
${context ? `Context: ${context}` : ''}

Requirements:
- Tone: ${tone}
- Length: ${settings.autoLength}
${settings.includeGreeting ? '- Include greeting' : ''}
${settings.includeSignature ? `- Sign as ${settings.yourName}` : ''}

Only provide the reply text.`
          }]
        })
      });

      const data = await response.json();
      
      if (data.error) {
        setGeneratedReply(`Error: ${data.error.message}`);
      } else {
        setGeneratedReply(data.content[0].text);
      }
    } catch (error) {
      setGeneratedReply(`Error: ${error.message}`);
    }

    setIsGenerating(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="app-container">
      <div className="max-width">
        <div className="header">
          <div className="header-content">
            <Sparkles className="icon-large" />
            <h1>AI Auto-Reply</h1>
          </div>
          <p className="subtitle">Generate Smart Replies for WhatsApp & Email</p>
        </div>

        <div className="main-card">
          <div className="tabs">
            <button
              onClick={() => { setActiveTab('whatsapp'); setShowSetup(false); }}
              className={`tab ${activeTab === 'whatsapp' && !showSetup ? 'tab-active tab-whatsapp' : ''}`}
            >
              <MessageCircle className="icon-small" />
              WhatsApp
            </button>
            <button
              onClick={() => { setActiveTab('email'); setShowSetup(false); }}
              className={`tab ${activeTab === 'email' && !showSetup ? 'tab-active tab-email' : ''}`}
            >
              <Mail className="icon-small" />
              Email
            </button>
            <button
              onClick={() => setShowSetup(true)}
              className={`tab ${showSetup ? 'tab-active tab-setup' : ''}`}
            >
              <Settings className="icon-small" />
              Setup
            </button>
          </div>

          {showSetup ? (
            <div className="content">
              <div className="setup-box">
                <h3 className="setup-title">
                  <Sparkles className="icon-medium" />
                  Enter Your Claude API Key
                </h3>
                
                <div className="form-group">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-ant-api..."
                    className="input"
                  />
                  
                  <div className="info-box">
                    <h4>How to get API key:</h4>
                    <ol>
                      <li>Go to: console.anthropic.com</li>
                      <li>Click "Sign Up" or "Log In"</li>
                      <li>Click "API Keys" on left side</li>
                      <li>Click "Create Key" button</li>
                      <li>Copy the key (starts with sk-ant-)</li>
                      <li>Paste it in the box above</li>
                    </ol>
                  </div>

                  {apiKey && (
                    <div className="success-box">
                      ✓ API Key saved! You can now generate replies.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="content">
              <div className="form-group">
                <label>Message You Received</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Paste the message here..."
                  className="textarea"
                />
              </div>

              <div className="form-group">
                <label>Context (Optional)</label>
                <input
                  type="text"
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="e.g., meeting request, project update..."
                  className="input"
                />
              </div>

              <div className="form-group">
                <label>Reply Tone</label>
                <div className="tone-grid">
                  {['professional', 'friendly', 'casual', 'formal'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`tone-btn ${tone === t ? 'tone-btn-active' : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-box">
                <div className="settings-header">
                  <Settings className="icon-small" />
                  <span>Reply Settings</span>
                </div>
                
                <div className="settings-grid">
                  <div>
                    <label className="small-label">Length</label>
                    <select
                      value={settings.autoLength}
                      onChange={(e) => setSettings({...settings, autoLength: e.target.value})}
                      className="select"
                    >
                      <option value="short">Short</option>
                      <option value="medium">Medium</option>
                      <option value="long">Long</option>
                    </select>
                  </div>

                  <div>
                    <label className="small-label">Your Name</label>
                    <input
                      type="text"
                      value={settings.yourName}
                      onChange={(e) => setSettings({...settings, yourName: e.target.value})}
                      className="input"
                    />
                  </div>
                </div>

                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={settings.includeGreeting}
                      onChange={(e) => setSettings({...settings, includeGreeting: e.target.checked})}
                    />
                    Include Greeting
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={settings.includeSignature}
                      onChange={(e) => setSettings({...settings, includeSignature: e.target.checked})}
                    />
                    Include Signature
                  </label>
                </div>
              </div>

              <button
                onClick={generateReply}
                disabled={isGenerating || !message.trim()}
                className="generate-btn"
              >
                {isGenerating ? (
                  <>
                    <div className="spinner" />
                    Generating Reply...
                  </>
                ) : (
                  <>
                    <Sparkles className="icon-small" />
                    Generate Reply
                  </>
                )}
              </button>

              {generatedReply && (
                <div className="reply-box">
                  <div className="reply-header">
                    <span>Your Reply:</span>
                    <button onClick={copyToClipboard} className="copy-btn">
                      {copied ? (
                        <>
                          <Check className="icon-tiny" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="icon-tiny" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="reply-text">
                    {generatedReply}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}