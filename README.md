Сервис для отображения данных о заказе

Этот проект представляет собой сервис, который подписывается на канал в NATS Streaming, получает данные о заказах, сохраняет их в PostgreSQL и кэширует в памяти. Данные можно просмотреть через веб-интерфейс, написанный на React.

Как запустить

1.  Клонировать репозиторий:

    git clone https://github.com/your-username/order-service-demo.git
    cd order-service-demo

2.  Запустить зависимости в Docker:

    docker run --name my-postgres -e POSTGRES_PASSWORD=mypassword -e POSTGRES_USER=myuser -e POSTGRES_DB=orders_db -p 5432:5432 -d postgres

    docker run -d -p 4222:4222 -p 8222:8222 --name my-nats-streaming nats-streaming:latest -p 4222 -m 8222 -cid test-cluster
	

3.  Запустить бэкенд-сервис:

    go run ./cmd/service/main.go

4.  Запустить фронтенд-приложение):

    cd frontend
    npm install
    npm start

5.  Для отправки тестовых данных:

    go run ./cmd/publisher/main.go