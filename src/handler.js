const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} = require('@aws-sdk/lib-dynamodb');

const REGION = process.env.AWS_REGION || 'us-east-1';
const TABLE_NAME = process.env.TABLE_NAME || 'LambdaItemsTable';

const docClient = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }), {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

const jsonResponse = (statusCode, payload) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(payload),
});

const parseBody = (event) => {
  if (!event?.body) {
    return {};
  }

  if (typeof event.body === 'object') {
    return event.body;
  }

  try {
    return JSON.parse(event.body);
  } catch (error) {
    throw new Error('INVALID_JSON');
  }
};

const getMethod = (event) =>
  event?.requestContext?.http?.method ||
  event?.httpMethod ||
  event?.requestContext?.httpMethod ||
  'GET';

const getPathParameters = (event) => event?.pathParameters || {};

const buildItem = (data = {}) => {
  const { id, ...rest } = data;

  if (!id) {
    throw new Error('MISSING_ID');
  }

  return {
    id,
    createdAt: new Date().toISOString(),
    ...rest,
  };
};

const putItem = async (item) =>
  docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    }),
  );

const getItem = async (id) =>
  docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { id },
    }),
  );

module.exports.handler = async (event = {}) => {
  try {
    const method = getMethod(event);

    switch (method) {
      case 'POST': {
        const payload = parseBody(event);
        const item = buildItem(payload);
        await putItem(item);
        return jsonResponse(201, { message: 'Item created', item });
      }
      case 'GET': {
        const { id } = getPathParameters(event);
        if (!id) {
          return jsonResponse(400, { message: 'Missing path parameter: id' });
        }
        const { Item } = await getItem(id);
        if (!Item) {
          return jsonResponse(404, { message: 'Item not found' });
        }
        return jsonResponse(200, Item);
      }
      default:
        return jsonResponse(405, { message: `Unsupported method: ${method}` });
    }
  } catch (error) {
    if (error.message === 'INVALID_JSON') {
      return jsonResponse(400, { message: 'Request body must be valid JSON' });
    }
    if (error.message === 'MISSING_ID') {
      return jsonResponse(400, { message: 'Request body must include an id field' });
    }
    console.error('Unhandled error', error);
    return jsonResponse(500, { message: 'Internal Server Error' });
  }
};

