/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ChevronRight, Download, Database, Users, Search, Plus, Trash2, Edit3, Info, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Student {
  rollNumber: number;
  name: string;
  email: string;
  age: number;
  grade: string;
}

export default function App() {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('students_cpp_sim');
    return saved ? JSON.parse(saved) : [];
  });
  const [history, setHistory] = useState<string[]>(['[SYSTEM] Student Management System (C++) Initialized.', '[INFO] Persistence Layer: students.dat (Simulated)', '[HELP] Type "help" or use the menu to begin.']);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'menu' | 'add' | 'update' | 'delete' | 'search'>('menu');
  const [currentStep, setCurrentStep] = useState(0);
  const [tempStudent, setTempStudent] = useState<Partial<Student>>({});
  const [targetRoll, setTargetRoll] = useState<number | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('students_cpp_sim', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const addLog = (msg: string, type: 'cmd' | 'info' | 'error' | 'success' | 'data' = 'info') => {
    setHistory(prev => [...prev, msg]);
  };

  const handleCommand = (cmd: string) => {
    const cleanCmd = cmd.trim().toLowerCase();
    if (!cleanCmd && mode === 'menu') return;
    
    addLog(`> ${cmd}`, 'cmd');

    if (mode === 'menu') {
      switch (cleanCmd) {
        case '1':
        case 'add':
          setMode('add');
          setCurrentStep(0);
          addLog('--- ADD NEW RECORD ---');
          addLog('Enter Roll Number:');
          break;
        case '2':
        case 'display':
          displayAll();
          break;
        case '3':
        case 'update':
          setMode('update');
          setCurrentStep(0);
          addLog('--- UPDATE RECORD ---');
          addLog('Enter Roll Number to update:');
          break;
        case '4':
        case 'delete':
          setMode('delete');
          setCurrentStep(0);
          addLog('--- DELETE RECORD ---');
          addLog('Enter Roll Number to delete:');
          break;
        case '5':
        case 'search':
          setMode('search');
          setCurrentStep(0);
          addLog('--- SEARCH RECORD ---');
          addLog('Enter Roll Number to search:');
          break;
        case '6':
        case 'exit':
          addLog('Exiting System. Session saved to students.dat');
          break;
        case 'help':
          addLog('Available Commands:');
          addLog('  1 or "add"     - Create new student');
          addLog('  2 or "display" - List all records');
          addLog('  3 or "update"  - Modify existing record');
          addLog('  4 or "delete"  - Remove a record');
          addLog('  5 or "search"  - Find by Roll Number');
          addLog('  6 or "exit"    - Close application');
          addLog('  "clear"        - Clear console history');
          break;
        case 'clear':
          setHistory([]);
          break;
        default:
          addLog('Invalid choice! Type "help" for options.', 'error');
      }
    } else {
      processStep(cmd);
    }
    setInput('');
  };

  const processStep = (val: string) => {
    if (mode === 'add') {
      const steps = ['rollNumber', 'name', 'email', 'age', 'grade'];
      const prompts = ['Enter Name:', 'Enter Email:', 'Enter Age:', 'Enter Grade:', 'SUCCESS: Record added to students.dat'];
      
      const currentField = steps[currentStep];
      let processedVal: any = val;
      
      if (currentField === 'rollNumber' || currentField === 'age') {
        processedVal = parseInt(val);
        if (isNaN(processedVal)) {
          addLog(`Invalid input. Please enter a number for ${currentField}:`, 'error');
          return;
        }
        if (currentField === 'rollNumber' && students.some(s => s.rollNumber === processedVal)) {
          addLog(`Error: Roll Number ${processedVal} already exists. Enter unique Roll Number:`, 'error');
          return;
        }
      }

      const updated = { ...tempStudent, [currentField]: processedVal };
      setTempStudent(updated);

      if (currentStep < steps.length - 1) {
        addLog(prompts[currentStep]);
        setCurrentStep(prev => prev + 1);
      } else {
        setStudents(prev => [...prev, updated as Student]);
        addLog(prompts[currentStep], 'success');
        setMode('menu');
        setTempStudent({});
      }
    } else if (mode === 'update') {
      if (currentStep === 0) {
        const roll = parseInt(val);
        if (isNaN(roll)) {
          addLog('Invalid Roll Number. Enter a numeric value:', 'error');
          return;
        }
        const exists = students.find(s => s.rollNumber === roll);
        if (exists) {
          setTargetRoll(roll);
          setTempStudent(exists);
          addLog(`Current Name: ${exists.name}. Enter New Name (or press Enter to keep):`);
          setCurrentStep(1);
        } else {
          addLog(`Record with Roll Number ${roll} not found!`, 'error');
          setMode('menu');
        }
      } else {
        const steps = ['', 'name', 'email', 'age', 'grade'];
        const prompts = ['', 'Enter New Email:', 'Enter New Age:', 'Enter New Grade:', 'SUCCESS: Record updated in students.dat'];
        
        const currentField = steps[currentStep];
        let processedVal: any = val || tempStudent[currentField as keyof Student];
        
        if (currentField === 'age') {
          processedVal = parseInt(val) || tempStudent.age;
        }

        const updated = { ...tempStudent, [currentField]: processedVal };
        setTempStudent(updated);

        if (currentStep < steps.length - 1) {
          addLog(prompts[currentStep]);
          setCurrentStep(prev => prev + 1);
        } else {
          setStudents(prev => prev.map(s => s.rollNumber === targetRoll ? (updated as Student) : s));
          addLog(prompts[currentStep], 'success');
          setMode('menu');
          setTargetRoll(null);
          setTempStudent({});
        }
      }
    } else if (mode === 'delete') {
      const roll = parseInt(val);
      if (isNaN(roll)) {
        addLog('Invalid Roll Number.', 'error');
        setMode('menu');
        return;
      }
      const exists = students.find(s => s.rollNumber === roll);
      if (exists) {
        setStudents(prev => prev.filter(s => s.rollNumber !== roll));
        addLog(`SUCCESS: Record for Roll No ${roll} deleted.`, 'success');
      } else {
        addLog('Record not found!', 'error');
      }
      setMode('menu');
    } else if (mode === 'search') {
      const roll = parseInt(val);
      if (isNaN(roll)) {
        addLog('Invalid Roll Number.', 'error');
        setMode('menu');
        return;
      }
      const s = students.find(s => s.rollNumber === roll);
      if (s) {
        addLog(`--- RECORD FOUND ---`, 'data');
        addLog(`Roll No: ${s.rollNumber}`);
        addLog(`Name:    ${s.name}`);
        addLog(`Email:   ${s.email}`);
        addLog(`Age:     ${s.age}`);
        addLog(`Grade:   ${s.grade}`);
        addLog(`--------------------`);
      } else {
        addLog('Student not found!', 'error');
      }
      setMode('menu');
    }
  };

  const displayAll = () => {
    if (students.length === 0) {
      addLog('No records found in students.dat', 'info');
      return;
    }
    addLog('--------------------------------------------------------------------------------', 'data');
    addLog('ROLL NO   NAME                 EMAIL                    AGE       GRADE', 'data');
    addLog('--------------------------------------------------------------------------------', 'data');
    students.forEach(s => {
      const line = `${s.rollNumber.toString().padEnd(10)}${s.name.substring(0, 20).padEnd(21)}${s.email.substring(0, 24).padEnd(25)}${s.age.toString().padEnd(10)}${s.grade}`;
      addLog(line, 'data');
    });
    addLog('--------------------------------------------------------------------------------', 'data');
  };

  const downloadCPP = () => {
    addLog('[SYSTEM] Preparing main.cpp for download...');
    // In a real app, this would trigger a file download
    addLog('[INFO] main.cpp is available in the project files.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-slate-800 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-lg shadow-lg shadow-blue-200">
              <Database className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Student Management System</h1>
              <p className="text-sm text-slate-500 font-medium">C++ Implementation & Persistent Storage</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={downloadCPP}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors"
            >
              <Download className="h-4 w-4" />
              Source Code
            </button>
            <div className="h-8 w-[1px] bg-slate-200 mx-2 hidden md:block" />
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Status</span>
              <span className="flex items-center gap-1.5 text-xs font-bold text-green-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                OPERATIONAL
              </span>
            </div>
          </div>
        </header>

        {/* Main Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Quick Actions & Stats */}
          <div className="lg:col-span-4 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <Users className="h-5 w-5 text-blue-500 mb-2" />
                <div className="text-2xl font-bold">{students.length}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Total Students</div>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <Database className="h-5 w-5 text-purple-500 mb-2" />
                <div className="text-2xl font-bold">{(students.length * 0.12).toFixed(2)}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">File Size (KB)</div>
              </div>
            </div>

            {/* Menu Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  <Command className="h-3.5 w-3.5" /> Quick Menu
                </h2>
              </div>
              <div className="p-2">
                {[
                  { id: '1', label: 'Add Student', icon: Plus, color: 'text-green-600', bg: 'hover:bg-green-50' },
                  { id: '2', label: 'Display All', icon: Terminal, color: 'text-blue-600', bg: 'hover:bg-blue-50' },
                  { id: '3', label: 'Update Record', icon: Edit3, color: 'text-orange-600', bg: 'hover:bg-orange-50' },
                  { id: '4', label: 'Delete Record', icon: Trash2, color: 'text-red-600', bg: 'hover:bg-red-50' },
                  { id: '5', label: 'Search Record', icon: Search, color: 'text-purple-600', bg: 'hover:bg-purple-50' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleCommand(item.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all group ${item.bg}`}
                  >
                    <div className={`p-2 rounded-md bg-white border border-slate-100 shadow-sm group-hover:scale-110 transition-transform ${item.color}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                    <ChevronRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* System Info */}
            <div className="bg-blue-600 rounded-xl p-6 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-2">C++ Core Engine</h3>
                <p className="text-xs text-blue-100 leading-relaxed mb-4">
                  This application uses a simulated C++ runtime. All data operations follow the logic defined in main.cpp using binary file handling patterns.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-bold bg-blue-700/50 w-fit px-2 py-1 rounded">
                  <Info className="h-3 w-3" />
                  PERSISTENCE: LOCAL_STORAGE_DAT
                </div>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <Terminal className="h-32 w-32" />
              </div>
            </div>
          </div>

          {/* Right: Modern Terminal Console */}
          <div className="lg:col-span-8 flex flex-col h-[650px] bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            {/* Terminal Header */}
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="text-[10px] text-slate-400 font-bold tracking-[0.2em] uppercase">System Console</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] text-blue-400 font-mono">main.cpp:running</span>
                <button 
                  onClick={() => setHistory([])}
                  className="text-[10px] text-slate-500 hover:text-slate-300 font-bold uppercase transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Terminal Body */}
            <div 
              ref={scrollRef}
              className="flex-1 p-6 overflow-y-auto font-mono text-sm space-y-1.5 bg-slate-50/50 selection:bg-blue-100 selection:text-blue-900"
            >
              <AnimatePresence initial={false}>
                {history.map((line, i) => {
                  const isCommand = line.startsWith('> ');
                  const isData = line.includes('---') || line.includes('ROLL NO') || line.includes('----------------');
                  
                  return (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`whitespace-pre-wrap break-all leading-relaxed ${
                        isCommand ? 'text-blue-600 font-bold mt-4' : 
                        isData ? 'text-slate-500 font-medium' :
                        line.includes('SUCCESS') ? 'text-green-600 font-bold' :
                        line.includes('Error') || line.includes('Invalid') ? 'text-red-500 font-bold' :
                        'text-slate-700'
                      }`}
                    >
                      {line}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {mode !== 'menu' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-slate-400 text-xs mt-4 flex items-center gap-2 animate-pulse"
                >
                  <div className="w-1 h-3 bg-slate-300" />
                  WAITING FOR INPUT...
                </motion.div>
              )}
            </div>

            {/* Terminal Input */}
            <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
              <div className="flex items-center gap-2 text-slate-400 font-bold text-sm">
                <span className="text-blue-500">{mode === 'menu' ? 'main' : mode}</span>
                <span>❯</span>
              </div>
              <input
                autoFocus
                type="text"
                value={input}
                placeholder={mode === 'menu' ? "Enter command (1-6)..." : "Enter value..."}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCommand(input)}
                className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder:text-slate-300 font-mono text-sm"
              />
              <div className="flex items-center gap-2 px-2 py-1 bg-slate-50 rounded border border-slate-200 text-[10px] font-bold text-slate-400">
                <span className="opacity-50">PRESS</span>
                <span className="text-slate-600">ENTER</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-4">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            &copy; 2024 Student Management System • C++ Virtual Environment • Persistent Binary Storage
          </p>
        </footer>
      </div>
    </div>
  );
}
