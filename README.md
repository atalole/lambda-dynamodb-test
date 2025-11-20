# Node.js AWS Lambda with DynamoDB

This project is a minimal starter for building a serverless API on AWS
using a Lambda function (Node.js 18) that persists data to a DynamoDB
table via the AWS SDK for JavaScript (v3).

## Project layout

- `src/handler.js` — Lambda entry point that supports `POST /items` to
  create an item and `GET /items/{id}` to fetch it back from DynamoDB.
- `template.yaml` — AWS SAM template that wires up the Lambda, HttpApi,
  and DynamoDB table.

## Prerequisites

- Node.js 18+
- AWS SAM CLI for local testing/deployment (`brew install aws-sam-cli`
  or see the [docs](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli.html))
- Configured AWS credentials (`aws configure`)

## Useful commands

Install dependencies:

```bash
npm install
```

Run the Lambda locally with SAM:

```bash
sam local start-api
```

Deploy to AWS (guided first run):

```bash
sam deploy --guided
```

Invoke the POST endpoint:

```bash
curl -X POST "$API_URL/items" \
  -H "Content-Type: application/json" \
  -d '{"id":"123","title":"example"}'
```

Fetch the same item:

```bash
curl "$API_URL/items/123"
```

