import { expect, test } from 'claude-code/testing'
import {
  credentialProblem,
  gitProblem,
  iacArtifactProblem,
  iamWildcardProblem,
  kubernetesProblem,
  temporalProblem,
  terraformCommandProblem,
  terraformCredentialProblem,
} from './register'

// The hook under test sits above this "engine" stand-in, which answers any call that gets
// through: a `deny` means a guard blocked it.
const allowAll = (on: any) => on('tool.call', () => ({ result: 'ran' as any, text: 'ran' }))
const blocked = (r: any) => typeof r.deny === 'string'
const denies = (f: (c: string) => unknown, c: string) => [c, f(c) !== undefined]

// Fake credentials assembled at runtime, so this file's text holds no real-looking token.
const fakeAkid = 'AK' + 'IA' + 'Q3EXAMPLE7ABCD12'
const fakeSecret = 'wJalr' + 'XUtnFEMI/K7MDENG/bPxRfiCY' + 'EXAMPLEKEY'

test('terraform/tofu commands that change infrastructure or state are blocked; reads are not', () => {
  for (const c of [
    'terraform apply',
    'terraform apply -auto-approve',
    'tofu apply plan.tfplan',
    'terraform -chdir=stacks/vpc destroy',
    'cd infra && terraform import aws_s3_bucket.b my-bucket',
    'terraform state rm aws_instance.a',
    'terraform state push x.tfstate',
    'terraform force-unlock 0b41e2c7',
    'terragrunt run-all apply',
    'C:/tools/terraform.exe apply',
    'aws iam create-access-key --user-name ci',
  ]) {
    expect(denies(terraformCommandProblem, c)).toEqual([c, true])
  }
  for (const c of [
    'terraform plan -out=plan.tfplan -input=false',
    'terraform validate -json',
    'terraform fmt -check -recursive',
    'terraform init -backend=false',
    'terraform test',
    'terraform state list',
    'terraform show -json plan.tfplan',
    'tofu plan',
    'git commit -m "terraform apply fix"',
    'echo "run terraform destroy later"',
    'aws iam list-roles',
  ]) {
    expect(denies(terraformCommandProblem, c)).toEqual([c, false])
  }
})

test('git hygiene matches the other kits, and state/plan files can never be staged', () => {
  for (const c of [
    'git add -A',
    'git add .',
    'git commit -am "x"',
    'git commit --no-verify -m x',
    'git push -f',
    'git add stacks/vpc/terraform.tfstate',
    'git add plan.tfplan',
    'git add modules/vpc/.terraform/providers/x',
    'git add .terraform',
  ]) {
    expect(denies(gitProblem, c)).toEqual([c, true])
  }
  for (const c of ['git add modules/vpc/main.tf modules/vpc/.terraform.lock.hcl', 'git commit -m "fix -a flag"', 'git push --force-with-lease']) {
    expect(denies(gitProblem, c)).toEqual([c, false])
  }
})

test('state, saved plans and provider caches are never written; the lock file is fine', () => {
  expect(iacArtifactProblem('D:/infra/stacks/vpc/terraform.tfstate')).toBeDefined()
  expect(iacArtifactProblem('D:/infra/terraform.tfstate.backup')).toBeDefined()
  expect(iacArtifactProblem('D:\\infra\\plan.tfplan')).toBeDefined()
  expect(iacArtifactProblem('D:/infra/.terraform/terraform.tfstate')).toBeDefined()
  expect(iacArtifactProblem('D:/infra/.terraform.lock.hcl')).toBeUndefined()
  expect(iacArtifactProblem('D:/infra/main.tf')).toBeUndefined()
})

test('literal AWS keys in Terraform are blocked; references are not', () => {
  expect(terraformCredentialProblem('D:/infra/providers.tf', 'provider "aws" {\n  access_key = "AKIAEXAMPLEEXAMPLE"\n}')).toBeDefined()
  expect(terraformCredentialProblem('D:/infra/prod.tfvars', 'secret_key = "abcdefghijklmnop"')).toBeDefined()

  expect(terraformCredentialProblem('D:/infra/providers.tf', 'access_key = var.access_key')).toBeUndefined()
  expect(terraformCredentialProblem('D:/infra/providers.tf', 'access_key = "${var.k}"')).toBeUndefined()
  expect(terraformCredentialProblem('D:/infra/README.md', 'access_key = "AKIAEXAMPLEEXAMPLE"')).toBeUndefined()
})

test('wildcard-admin IAM is blocked in policies; specific and service-scoped actions are fine', () => {
  expect(iamWildcardProblem('D:/infra/policy.json', '{ "Statement": [{ "Effect": "Allow", "Action": "*", "Resource": "*" }] }')).toBeDefined()
  expect(iamWildcardProblem('D:/infra/policy.json', '{ "Action": ["*"] }')).toBeDefined()
  expect(iamWildcardProblem('D:/infra/iam.tf', 'statement {\n  actions = ["*"]\n}')).toBeDefined()
  expect(iamWildcardProblem('D:/infra/onboarding.yaml', '      - Effect: Allow\n        Action: "*"')).toBeDefined()

  expect(iamWildcardProblem('D:/infra/policy.json', '{ "Action": ["ec2:Describe*", "tag:GetResources"] }')).toBeUndefined()
  expect(iamWildcardProblem('D:/infra/iam.tf', 'actions = ["kms:*"]')).toBeUndefined()
  expect(iamWildcardProblem('D:/docs/guide.md', '"Action": "*"')).toBeUndefined()
})

test('Kubernetes: privileged and :latest are blocked in manifests and charts only', () => {
  const pod = 'apiVersion: v1\nkind: Pod\nspec:\n  containers:\n    - name: runner\n'
  expect(kubernetesProblem('D:/k8s/runner.yaml', pod + '      image: nuvoros/runner:1.4.2\n      securityContext:\n        privileged: true\n')).toBeDefined()
  expect(kubernetesProblem('D:/k8s/runner.yaml', pod + '      image: nuvoros/runner:latest\n')).toBeDefined()
  expect(kubernetesProblem('D:/charts/runner/values.yaml', 'image:\n  repository: nuvoros/runner\n  tag: latest\n')).toBeDefined()

  expect(kubernetesProblem('D:/k8s/runner.yaml', pod + '      image: nuvoros/runner@sha256:9f3c\n      securityContext:\n        privileged: false\n')).toBeUndefined()
  expect(kubernetesProblem('D:/.github/workflows/ci.yml', 'runs-on: ubuntu-latest\nimage: node:latest')).toBeUndefined()
})

test('Temporal: JDK time, sleep, randomness and threads are blocked in workflow implementations only', () => {
  const f = 'D:/svc/src/main/java/com/nuvoros/change/ApplyWorkflowImpl.java'
  for (const code of [
    'long t = System.currentTimeMillis();',
    'Instant now = Instant.now();',
    'LocalDateTime.now()',
    'Thread.sleep(1000);',
    'new Random().nextInt()',
    'UUID.randomUUID()',
    'Executors.newFixedThreadPool(2)',
  ]) {
    expect([code, temporalProblem(f, code) !== undefined]).toEqual([code, true])
  }
  expect(temporalProblem(f, 'long t = Workflow.currentTimeMillis(); Workflow.sleep(Duration.ofMinutes(5)); Workflow.randomUUID();')).toBeUndefined()
  expect(temporalProblem('D:/svc/src/main/java/com/nuvoros/change/ApplyActivitiesImpl.java', 'Instant.now()')).toBeUndefined()
})

test('known credential formats are blocked in any file', () => {
  expect(credentialProblem('D:/infra/notes.md', `key ${fakeAkid}`)).toBeDefined()
  expect(credentialProblem('D:/infra/.env', `AWS_SECRET_ACCESS_KEY=${fakeSecret}`)).toBeDefined()
  expect(credentialProblem('D:/infra/notes.md', 'AWS_SECRET_ACCESS_KEY=<from secrets manager>')).toBeUndefined()
})

test('the hooks are wired: Write, Edit, Bash and PowerShell are all guarded', async ($, on) => {
  allowAll(on)
  expect(blocked(await $.tool.call({ tool: 'Bash', command: 'terraform apply -auto-approve' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'PowerShell', command: 'tofu destroy' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Bash', command: 'git add terraform.tfstate' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Write', file_path: 'D:/infra/terraform.tfstate', content: '{}' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Edit', file_path: 'D:/svc/XWorkflowImpl.java', old_string: 'a', new_string: 'Thread.sleep(5)' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Write', file_path: 'D:/infra/README.md', content: `key ${fakeAkid}` } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Bash', command: 'terraform plan -out=plan.tfplan' } as any))).toBe(false)
  expect(blocked(await $.tool.call({ tool: 'Write', file_path: 'D:/infra/main.tf', content: 'resource "aws_s3_bucket" "b" {}' } as any))).toBe(false)
})
