FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_NODE_URL=http://localhost:5000
ARG VITE_PYTHON_URL=http://localhost:8000
ARG VITE_RAZORPAY_KEY_ID=
ENV VITE_NODE_URL=$VITE_NODE_URL
ENV VITE_PYTHON_URL=$VITE_PYTHON_URL
ENV VITE_RAZORPAY_KEY_ID=$VITE_RAZORPAY_KEY_ID

RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
