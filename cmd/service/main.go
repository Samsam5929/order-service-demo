// cmd/service/main.go
package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"sync"

	_ "github.com/lib/pq"
	"github.com/nats-io/stan.go"
	"github.com/rs/cors"
)

type Order struct {
	OrderUID    string `json:"order_uid"`
	TrackNumber string `json:"track_number"`
	Entry       string `json:"entry"`
}

func restoreCacheFromDB(cache *sync.Map, db *sql.DB) error {
	rows, err := db.Query("SELECT order_uid, data FROM orders")
	if err != nil {
		return fmt.Errorf("ошибка при запросе к БД для восстановления кэша: %w", err)
	}
	defer rows.Close()

	count := 0
	for rows.Next() {
		var uid string
		var data []byte
		if err := rows.Scan(&uid, &data); err != nil {
			log.Printf("Ошибка сканирования строки при восстановлении кэша: %v", err)
			continue
		}
		cache.Store(uid, data)
		count++
	}
	log.Printf("Кэш успешно восстановлен. Загружено %d записей.", count)
	return nil
}

func main() {
	connStr := "postgres://myuser:mypassword@localhost:5432/orders_db?sslmode=disable"
	db, err := sql.Open("postgres", connStr)
	if err != nil {
		log.Fatalf("Ошибка подключения к БД: %v", err)
	}
	defer db.Close()

	if err = db.Ping(); err != nil {
		log.Fatalf("Не удалось проверить подключение к БД: %v", err)
	}
	log.Println("Успешное подключение к PostgreSQL!")

	var cache sync.Map
	if err := restoreCacheFromDB(&cache, db); err != nil {
		log.Fatalf("Ошибка восстановления кэша: %v", err)
	}

	sc, err := stan.Connect("test-cluster", "service-client-1", stan.NatsURL("nats://localhost:4222"))
	if err != nil {
		log.Fatalf("Ошибка подключения к NATS Streaming: %v", err)
	}
	defer sc.Close()
	log.Println("Успешное подключение к NATS Streaming!")

	_, err = sc.Subscribe("orders", func(m *stan.Msg) {
		var order Order
		if err := json.Unmarshal(m.Data, &order); err != nil {
			log.Printf("Ошибка декодирования JSON: %v", err)
			return
		}
		if order.OrderUID == "" {
			log.Println("Сообщение не содержит order_uid, игнорируем")
			return
		}

		_, err := db.Exec("INSERT INTO orders (order_uid, data) VALUES ($1, $2) ON CONFLICT (order_uid) DO NOTHING", order.OrderUID, m.Data)
		if err != nil {
			log.Printf("Ошибка сохранения в БД: %v", err)
			return
		}

		cache.Store(order.OrderUID, m.Data)
		log.Printf("Заказ %s успешно обработан и сохранен.", order.OrderUID)

	}, stan.DurableName("my-durable"))

	if err != nil {
		log.Fatalf("Ошибка подписки на канал NATS: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/order", func(w http.ResponseWriter, r *http.Request) {
		orderID := r.URL.Query().Get("id")
		data, ok := cache.Load(orderID)
		if !ok {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Write(data.([]byte))
	})

	c := cors.New(cors.Options{
		AllowedOrigins: []string{"http://localhost:3000"},
		AllowedMethods: []string{"GET"},
	})
	handler := c.Handler(mux)

	log.Println("HTTP API-сервер запущен на http://localhost:8080")
	if err := http.ListenAndServe(":8080", handler); err != nil {
		log.Fatalf("Ошибка запуска HTTP-сервера: %v", err)
	}
}