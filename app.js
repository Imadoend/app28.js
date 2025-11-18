const e = require('express');
const f = require('fs');
const { exec } = require('child_process');

const app = e();
const TJP = 'tasks.tjp';

app.use(e.urlencoded()).set('view engine', 'ejs');

if (!f.existsSync(TJP)) f.writeFileSync(TJP, `
project P "P" 2025-11-18 +365d
resource student "Student"
resource teacher "Teacher"
`);

const T = () => [
  ...new Set(
    f.readFileSync(TJP, 'utf8')
      .match(/task\s+(\w+)/g)?.map(t => t.split(/\s+/)[1]) || []
  )
];

app.get('/', (_, r) => r.render('index', {
  t: T(),
  r: ['student', 'teacher'],
  c: f.readFileSync(TJP, 'utf8')
}));

app.post('/add', ({ body: { taskName, assignee, depends, duration } }, r) => {
  if (['student','teacher'].includes(assignee) && /^\w+$/.test(taskName)) {
    const dep = depends ? `  depends ${depends}\n` : '';
    f.appendFileSync(TJP, `task ${taskName} "${taskName}" {\n  duration ${duration}d\n  allocate ${assignee}\n${dep}}\n\n`);
  }
  r.redirect('/');
});

app.get('/report', (_, r) =>
  exec(`tj3 ${TJP}`, (e, o, x) =>
    r.send(e
      ? `<h3>Ошибка</h3><pre>${x}</pre>`
      : `<h3>Отчёт готов!</h3><a href="reports/index.html" target="_blank">Открыть</a><pre>${o}</pre>`
    )
  )
);

app.listen(3000);
