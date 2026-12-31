export const statuses=['Saved','Applied','Interview','Offer','Rejected'];
export const sampleResume=`Alex Morgan
Frontend developer | Lagos, Nigeria
SUMMARY
Developer building accessible web applications with React and JavaScript.
SKILLS
React, JavaScript, HTML, CSS, Python, Git, REST APIs, Figma
PROJECTS
• Built a responsive finance dashboard in React with reusable components.
• Created a Python REST API with validation and automated testing.
• Improved page load performance by 20% through asset optimization.
EDUCATION
B.Sc. Computer Science — Example University`;
export const sampleDescription=`We are hiring a Frontend Developer to build accessible products. Requirements: React, TypeScript, JavaScript, HTML, CSS, Git, REST APIs, automated testing and responsive design. Experience with Tailwind CSS, accessibility and collaboration with designers is a plus.`;
export const skills={
 'React':['react','react.js','reactjs'], 'JavaScript':['javascript','js'], 'TypeScript':['typescript','ts'], 'HTML':['html','html5'], 'CSS':['css','css3'], 'Tailwind CSS':['tailwind','tailwindcss'], 'Next.js':['next.js','nextjs'], 'Vue':['vue','vue.js'], 'Angular':['angular'], 'Python':['python'], 'FastAPI':['fastapi'], 'Django':['django'], 'Node.js':['node.js','nodejs'], 'Express':['express.js','expressjs','express'], 'SQL':['sql'], 'PostgreSQL':['postgresql','postgres'], 'MySQL':['mysql'], 'MongoDB':['mongodb'], 'Docker':['docker'], 'Kubernetes':['kubernetes','k8s'], 'AWS':['aws','amazon web services'], 'Azure':['azure'], 'Git':['git','github','gitlab'], 'CI/CD':['ci/cd','continuous integration','continuous delivery'], 'REST APIs':['rest api','rest apis','restful','restful api'], 'GraphQL':['graphql'], 'Automated testing':['automated testing','unit testing','unit tests','test automation','pytest','jest','vitest'], 'Accessibility':['accessibility','accessible','wcag'], 'Responsive design':['responsive design','responsive web','responsive'], 'Figma':['figma'], 'UI/UX':['ui/ux','ux design','user experience'], 'Excel':['excel','spreadsheets'], 'Power BI':['power bi'], 'Tableau':['tableau'], 'Pandas':['pandas'], 'Data analysis':['data analysis','data analytics'], 'Machine learning':['machine learning','ml'], 'Communication':['communication','communicating'], 'Collaboration':['collaboration','collaborate','cross-functional'], 'Project management':['project management','scrum','agile'], 'Customer service':['customer service','customer support'], 'Sales':['sales','business development'], 'Research':['research'], 'Writing':['technical writing','copywriting','content writing'], 'Leadership':['leadership','team lead'], 'Financial analysis':['financial analysis','financial modeling'], 'Accounting':['accounting','bookkeeping'], 'Security':['cybersecurity','security'], 'C++':['c++'], 'C#':['c#'], 'Java':['java'], 'Go':['golang'], 'Rust':['rust']
};
function contains(text,word){
 const escaped=word.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
 return new RegExp('(^|[^a-z0-9])'+escaped+'(?=$|[^a-z0-9])','i').test(text);
}
export function knownSkills(text){return Object.entries(skills).filter(([,aliases])=>aliases.some(a=>contains(text,a))).map(([name])=>name)}
export function analyze(resume,description){
 const required=knownSkills(description), evidence=knownSkills(resume);
 const matched=required.filter(s=>evidence.includes(s)), missing=required.filter(s=>!evidence.includes(s));
 const checks=[
  {label:'Summary or profile section',ok:/\b(summary|profile|objective)\b/i.test(resume)},
  {label:'Skills section',ok:/\b(skills|competencies|technologies)\b/i.test(resume)},
  {label:'Experience or projects',ok:/\b(experience|projects|employment|work history)\b/i.test(resume)},
  {label:'Education or training',ok:/\b(education|training|certifications)\b/i.test(resume)},
  {label:'At least one number or measurable result',ok:/\b\d+(?:\.\d+)?\s*(%|percent|users|projects|hours|days|clients|months|years)\b|\d+%/i.test(resume)},
 ];
 const score=required.length?Math.round(100*matched.length/required.length):null;
 const suggestions=[];
 if(missing.length)suggestions.push('Review these keywords: '+missing.join(', ')+'. Add them only if you can substantiate them with actual experience.');
 if(!required.length)suggestions.push('No supported skills were detected in this job description. Try including the role requirements or compare the role manually.');
 if(!checks[2].ok)suggestions.push('Include a project or experience section with your actual responsibilities and outcomes.');
 if(!checks[4].ok)suggestions.push('Add measurable outcomes when you can verify them. Never invent numbers.');
 if(!checks[0].ok)suggestions.push('Write a short, role-specific summary using skills and experience you can demonstrate.');
 if(!checks[1].ok)suggestions.push('Group relevant skills under a clear skills heading.');
 if(!checks[3].ok)suggestions.push('Include relevant education, courses or training if applicable.');
 if(!suggestions.length)suggestions.push('Review each matched skill for concrete evidence and tailor your opening summary to this role.');
 return {required,evidence,matched,missing,checks,score,suggestions};
}
export function stats(jobs){
 return {total:jobs.length,active:jobs.filter(j=>['Applied','Interview'].includes(j.status)).length,interviews:jobs.filter(j=>j.status==='Interview').length,offers:jobs.filter(j=>j.status==='Offer').length};
}
export function guidedCover({resume,description,role,company}){
 const a=analyze(resume,description);
 const position=role.trim()||'[Role title]', org=company.trim()||'[Company]';
 const matching=a.matched.length?'My CV identifies '+a.matched.slice(0,5).join(', ')+', which are relevant to the position. ':'';
 return `Dear Hiring Team,\n\nI am writing to express my interest in the ${position} position at ${org}. ${matching}I would welcome the opportunity to contribute to your team.\n\n[Describe one genuine project or experience that demonstrates a requirement in the job description. Include your specific responsibility and a verified result.]\n\n[Explain why this company and role interest you, based on your own research.]\n\nThank you for considering my application. I would be glad to discuss how my experience aligns with your needs.\n\nSincerely,\n[Your name]`;
}
export function guidedInterview({description,role}){
 const ks=knownSkills(description).slice(0,4);
 const questions=ks.map(s=>({q:`Tell me about a time you used ${s}. What did you do and how did you measure the result?`,tip:'Prepare a genuine example: situation, task, action, result. If you have not used this skill, say so and describe your learning plan.'}));
 questions.push({q:`Why are you interested in this ${role.trim()||'role'}?`,tip:'Connect the role requirements to real experience and one specific reason you want to join.'},{q:'Describe a difficult problem or disagreement you handled.',tip:'Explain your actions, how you collaborated and what changed. Use a real example.'},{q:'What questions would you ask the hiring team?',tip:'Ask about priorities, expectations for the first 90 days and how the team measures success.'});
 return questions.map((x,i)=>`${i+1}. ${x.q}\n   Prepare: ${x.tip}`).join('\n\n');
}
export function today(){const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export function demoJobs(){return [
 {id:'demo-1',company:'Meridian Labs',role:'Frontend Developer',location:'Remote',status:'Interview',date:today(),notes:'Prepare a project walkthrough.',description:sampleDescription},
 {id:'demo-2',company:'Northstar Studio',role:'Junior Software Engineer',location:'Lagos',status:'Applied',date:today(),notes:'Follow up next week.',description:'React, Python, Git and REST APIs.'},
 {id:'demo-3',company:'Orbit Digital',role:'Full-stack Developer',location:'Hybrid',status:'Saved',date:today(),notes:'Review the requirements.',description:'React, TypeScript, SQL and Docker.'},
 {id:'demo-4',company:'Bloom Technologies',role:'UI Developer',location:'Remote',status:'Applied',date:today(),notes:'',description:'HTML, CSS, JavaScript, Figma and responsive design.'}
]}
