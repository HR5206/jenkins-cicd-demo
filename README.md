# Jenkins CI/CD Demo

A small Node.js and Express application with a Jenkins pipeline that builds
a Docker image, runs an HTTP integration test, and deploys the tested image
to a local Docker container.

I built this project to understand how a code change moves from GitHub
through automated checks to a running application.

## Technology

- Node.js 24 and Express
- Node's built-in test runner
- Docker
- Jenkins Declarative Pipeline
- Git and GitHub
- Windows commands for the Jenkins execution environment

## Application endpoints

| Endpoint | Behaviour |
|---|---|
| `/` | Displays the application's greeting. |
| `/health` | Returns HTTP 200 with `{"status":"OK"}`. |

## Project files

| File | Purpose |
|---|---|
| `app.js` | Defines the Express application and routes. |
| `app.test.js` | Checks the health endpoint through an HTTP request. |
| `package.json` | Defines dependencies and npm commands. |
| `package-lock.json` | Records the dependency versions used by npm. |
| `Dockerfile` | Builds the application image. |
| `.dockerignore` | Excludes local dependencies and other unnecessary files from the build context. |
| `.gitignore` | Excludes files that should not normally be tracked by Git. |
| `Jenkinsfile` | Defines checkout, build, test, deployment, and polling. |
| `screenshots/` | Contains evidence from the application's Jenkins runs. |

## Requirements

For the complete Jenkins workflow:

- Windows with Git available on the command-search path.
- Docker Desktop running with Linux containers.
- Jenkins LTS with a supported Java runtime.
- Jenkins Pipeline and Git plugins.
- Access to the GitHub repository.

Node.js is included in the Docker image. The Jenkins test command runs npm
inside that image.

## Build and test locally

Clone this repository and open a terminal in the project directory.

Build the image:

```powershell
docker build -t jenkins-cicd-demo:local .
```

Run the test in a temporary container:

```powershell
docker run --rm jenkins-cicd-demo:local npm test
```

The test starts the Express application on an available port, requests
`/health`, checks the HTTP status and JSON response, and closes the test
server.

Expected result: one passing test and no failing tests.

## Run a separate manual demo

This example uses host port 3001 so it can run alongside the Jenkins
deployment on host port 3000.

```powershell
docker run --rm -d --name jenkins-demo-manual -p 127.0.0.1:3001:3000 jenkins-cicd-demo:local
```

Open:

- [Manual demo homepage](http://127.0.0.1:3001/)
- [Manual demo health endpoint](http://127.0.0.1:3001/health)

Stop the manual demo:

```powershell
docker stop jenkins-demo-manual
```

Because it was started with `--rm`, Docker removes this manual container
when it stops.

## Jenkins setup

1. Download the Jenkins LTS WAR file from the official Jenkins website.
2. Save it as `jenkins.war` in a folder named `jenkins-learning` under
   your Windows user directory.
3. With a supported Java runtime installed, start Jenkins from PowerShell:

```powershell
Set-Location "$env:USERPROFILE\jenkins-learning"
$env:JENKINS_HOME = "$env:USERPROFILE\jenkins-learning-data"
java -jar .\jenkins.war --httpListenAddress=127.0.0.1 --httpPort=8080
```

4. Open [Jenkins](http://127.0.0.1:8080/), complete its setup wizard,
   and ensure the Pipeline and Git plugins are installed.
5. Create a Pipeline job named `jenkins-cicd-demo`.
6. Select **Pipeline script from SCM**, choose Git, and enter this
   repository's HTTPS clone URL.
7. Select the branch that contains the project. For a branch named
   `main`, the branch specifier is `*/main`.
8. Set the script path to `Jenkinsfile`.
9. Configure a read credential if the repository is private.
10. Keep Docker Desktop running and run the job once to apply its
    pipeline and trigger configuration.

The Windows account running Jenkins must be able to execute Git and
communicate with Docker.

## Pipeline stages

| Stage | Behaviour |
|---|---|
| Checkout | Retrieves the configured source revision using `checkout scm`. |
| Build | Builds an image tagged with the Jenkins build number. |
| Test | Runs `npm test` inside that image. |
| Deploy | Replaces the named local demo container with the tested image. |

The image reference follows this pattern:

```text
jenkins-cicd-demo:<build-number>
```

Build, Test, and Deploy use the same image reference within a run.

Concurrent executions of this job are disabled because they would share
the same deployment container and host port.

## Automatic builds

The Jenkinsfile contains:

```groovy
triggers {
    pollSCM('H/5 * * * *')
}
```

Jenkins checks the configured repository for changes at five-minute
intervals with a stable scheduling offset. A detected change can start
a new build.

Jenkins must remain running and able to access GitHub. The computer
must be awake, and Docker must be available for the pipeline commands.

After adding or changing the trigger configuration, run the pipeline
once so Jenkins applies it.

## Verify the deployment

After a successful run, open:

- [Jenkins deployment homepage](http://127.0.0.1:3000/)
- [Jenkins deployment health endpoint](http://127.0.0.1:3000/health)

The homepage should show the committed application's greeting.
The health endpoint should return:

```json
{"status":"OK"}
```

For troubleshooting:

```powershell
docker ps -a
docker logs jenkins-cicd-demo
```

## Test failure behaviour

The automated test expects HTTP 200 and `{"status":"OK"}` from `/health`.

Changing the response to `BROKEN` makes the test fail. The pipeline then
skips Deploy, so that failed build does not replace the existing
application container.

Restore the response to `OK` and push the correction to return the
project to its healthy state.

## Screenshots

### Build started by an SCM change

![Jenkins build started by an SCM change](screenshots/01-scm-trigger.png)

### Successful pipeline

![Successful Jenkins pipeline](screenshots/02-pipeline-success.png)

### Updated application

![Version 2 application running locally](screenshots/03-updated-app.png)

### Failed test prevents deployment

![Test failure with deployment skipped](screenshots/04-test-failure.png)

### Healthy deployed application

![Health endpoint returning OK](screenshots/05-health.png)

## Current scope

This project demonstrates deployment to one local Docker container.

The HTTP test checks the health route. The deployed container's
published endpoint is verified manually in the browser.

Deployment replaces the existing container and can briefly interrupt
service. The replacement procedure does not implement automatic
rollback if deployment itself fails.

## References

- [Jenkins Pipeline syntax](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Node.js test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)
- [Docker container execution](https://docs.docker.com/engine/containers/run/)