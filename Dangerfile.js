const { danger, warn, fail } = require("danger");

// 1. Validar se o PR tem uma descrição preenchida
const prDescription = danger.github.pr.body;
if (!prDescription || prDescription.length < 10) {
	fail(
		"❌ **Por favor, preencha a descrição deste Pull Request.** Explique o que foi feito.",
	);
}

// 2. Travar o PR se alterar o package.json mas esquecer do lockfile
const hasPackageChanges = danger.git.modified_files.includes("package.json");
const hasLockfileChanges = danger.git.modified_files.includes(
	"npm-shrinkwrap.json",
);

if (hasPackageChanges && !hasLockfileChanges) {
	fail(
		"❌ Você alterou o `package.json`, mas não atualizou o `npm-shrinkwrap.json`. Rode `npm install` localmente e envie o commit.",
	);
}

// 3. Dar um aviso amigável se o PR estiver ficando grande demais
const bigPRThreshold = 500;
const totalChanges = danger.github.pr.additions + danger.github.pr.deletions;
if (totalChanges > bigPRThreshold) {
	warn(
		`⚠️ Este PR está bem grande (${totalChanges} linhas alteradas). Se possível, tente dividi-lo em PRs menores.`,
	);
}
