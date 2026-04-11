package helper

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
)

func TestHashPassword(t *testing.T) {
	password := "mysecretpassword"

	hash, err := HashPassword(password)
	if err != nil {
		t.Fatalf("HashPassword returned error: %v", err)
	}

	if hash == "" {
		t.Fatal("HashPassword returned empty hash")
	}

	if hash == password {
		t.Fatal("HashPassword returned plaintext password")
	}
}

func TestHashPassword_DifferentHashes(t *testing.T) {
	password := "samepassword"

	hash1, _ := HashPassword(password)
	hash2, _ := HashPassword(password)

	if hash1 == hash2 {
		t.Fatal("Expected different hashes for same password (bcrypt uses random salt)")
	}
}

func TestCheckPasswordHash_Correct(t *testing.T) {
	password := "testpassword123"
	hash, _ := HashPassword(password)

	if !CheckPasswordHash(password, hash) {
		t.Fatal("CheckPasswordHash should return true for correct password")
	}
}

func TestCheckPasswordHash_Wrong(t *testing.T) {
	password := "testpassword123"
	hash, _ := HashPassword(password)

	if CheckPasswordHash("wrongpassword", hash) {
		t.Fatal("CheckPasswordHash should return false for wrong password")
	}
}

func TestCheckPasswordHash_EmptyPassword(t *testing.T) {
	hash, _ := HashPassword("realpassword")

	if CheckPasswordHash("", hash) {
		t.Fatal("CheckPasswordHash should return false for empty password")
	}
}

func TestCreateToken(t *testing.T) {
	id := uuid.New()
	secret := "test-secret-key"

	token, err := CreateToken(id, "guest", secret)
	if err != nil {
		t.Fatalf("CreateToken returned error: %v", err)
	}

	if token == "" {
		t.Fatal("CreateToken returned empty token")
	}
}

func TestCreateAndVerifyToken(t *testing.T) {
	id := uuid.New()
	secret := "test-secret-key"

	token, err := CreateToken(id, "guest", secret)
	if err != nil {
		t.Fatalf("CreateToken returned error: %v", err)
	}

	claims, err := VerifyToken(token, secret)
	if err != nil {
		t.Fatalf("VerifyToken returned error: %v", err)
	}

	if claims["userID"] != id.String() {
		t.Errorf("Expected userID %s, got %s", id.String(), claims["userID"])
	}

	if claims["role"] != "guest" {
		t.Errorf("Expected role 'guest', got %s", claims["role"])
	}
}

func TestCreateAndVerifyToken_AdminRole(t *testing.T) {
	id := uuid.New()
	secret := "test-secret-key"

	token, _ := CreateToken(id, "admin", secret)
	claims, err := VerifyToken(token, secret)
	if err != nil {
		t.Fatalf("VerifyToken returned error: %v", err)
	}

	if claims["role"] != "admin" {
		t.Errorf("Expected role 'admin', got %s", claims["role"])
	}
}

func TestVerifyToken_WrongSecret(t *testing.T) {
	id := uuid.New()

	token, _ := CreateToken(id, "guest", "secret-a")
	_, err := VerifyToken(token, "secret-b")

	if err == nil {
		t.Fatal("VerifyToken should fail with wrong secret")
	}
}

func TestVerifyToken_MalformedToken(t *testing.T) {
	_, err := VerifyToken("not.a.valid.token", "secret")
	if err == nil {
		t.Fatal("VerifyToken should fail with malformed token")
	}
}

func TestVerifyToken_EmptyToken(t *testing.T) {
	_, err := VerifyToken("", "secret")
	if err == nil {
		t.Fatal("VerifyToken should fail with empty token")
	}
}

func TestWriteJSON(t *testing.T) {
	recorder := httptest.NewRecorder()

	data := map[string]string{"message": "hello"}
	err := WriteJSON(recorder, data, http.StatusOK)
	if err != nil {
		t.Fatalf("WriteJSON returned error: %v", err)
	}

	if recorder.Code != http.StatusOK {
		t.Errorf("Expected status %d, got %d", http.StatusOK, recorder.Code)
	}

	contentType := recorder.Header().Get("Content-Type")
	if contentType != "application/json" {
		t.Errorf("Expected Content-Type 'application/json', got '%s'", contentType)
	}

	body := recorder.Body.String()
	if body == "" {
		t.Fatal("WriteJSON wrote empty body")
	}
}

func TestWriteJSON_CustomStatus(t *testing.T) {
	recorder := httptest.NewRecorder()

	WriteJSON(recorder, map[string]string{"ok": "true"}, http.StatusCreated)

	if recorder.Code != http.StatusCreated {
		t.Errorf("Expected status %d, got %d", http.StatusCreated, recorder.Code)
	}
}
