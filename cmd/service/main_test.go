// cmd/service/main_test.go
package main

import (
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"github.com/DATA-DOG/go-sqlmock"
	"github.com/stretchr/testify/assert"
)

func TestOrderHandlerWithSyncMap(t *testing.T) {
	var cache sync.Map
	testID := "test-uid-123"
	testData := []byte(`{"order_uid": "test-uid-123", "data": "some_data"}`)
	cache.Store(testID, testData)

	req := httptest.NewRequest("GET", "/order?id="+testID, nil)
	rr := httptest.NewRecorder()

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		orderID := r.URL.Query().Get("id")
		data, ok := cache.Load(orderID)
		if !ok {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Write(data.([]byte))
	})

	handler.ServeHTTP(rr, req)

	assert.Equal(t, http.StatusOK, rr.Code, "Код ответа должен быть 200 OK")
	assert.JSONEq(t, string(testData), rr.Body.String(), "Тело ответа должно совпадать с данными в кэше")

	reqNotFound := httptest.NewRequest("GET", "/order?id=non-existent-id", nil)
	rrNotFound := httptest.NewRecorder()
	handler.ServeHTTP(rrNotFound, reqNotFound)
	assert.Equal(t, http.StatusNotFound, rrNotFound.Code, "Код ответа для несуществующего ID должен быть 404 Not Found")
}

func TestCacheRestoreFromDBWithSyncMap(t *testing.T) {
	db, mock, err := sqlmock.New()
	assert.NoError(t, err)
	defer db.Close()

	testID := "b563feb7b2b84b6test"
	testData := `{"order_uid": "b563feb7b2b84b6test"}`
	rows := sqlmock.NewRows([]string{"order_uid", "data"}).
		AddRow(testID, []byte(testData))

	mock.ExpectQuery("SELECT order_uid, data FROM orders").WillReturnRows(rows)

	var cache sync.Map

	err = restoreCacheFromDB(&cache, db)

	assert.NoError(t, err, "Восстановление кэша не должно вызывать ошибок")
	assert.NoError(t, mock.ExpectationsWereMet(), "Должны были быть выполнены все ожидаемые запросы к БД")

	dataFromCache, ok := cache.Load(testID)
	assert.True(t, ok, "Данные должны были появиться в кэше")
	assert.Equal(t, []byte(testData), dataFromCache, "Данные в кэше должны совпадать с теми, что вернула БД")
}