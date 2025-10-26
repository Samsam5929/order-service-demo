// cmd/publisher/main.go
package main

import (
	"io/ioutil"
	"log"

	"github.com/nats-io/stan.go"
)

func main() {
	sc, err := stan.Connect("test-cluster", "publisher-client", stan.NatsURL("nats://localhost:4222"))
	if err != nil {
		log.Fatalf("Ошибка подключения к NATS: %v", err)
	}
	defer sc.Close()

	data, err := ioutil.ReadFile("model.json")
	if err != nil {
		log.Fatalf("Не удалось прочитать model.json: %v", err)
	}

	err = sc.Publish("orders", data)
	if err != nil {
		log.Fatalf("Ошибка публикации сообщения: %v", err)
	}

	log.Printf("Сообщение успешно опубликовано в канал 'orders'")
}