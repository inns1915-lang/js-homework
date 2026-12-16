const readline = require("node:readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Базовий клас Character (Абстракція та Інкапсуляція)
class Character {
  #name;
  #health;
  #attack;

  constructor(name, health, attack) {
    if (new.target === Character) {
      throw new Error("Не можна створити екземпляр абстрактного класу Character напряму");
    }
    this.#name = name;
    this.#health = health;
    this.#attack = attack;
  }

  get name() {
    return this.#name;
  }

  get health() {
    return this.#health;
  }

  get attackPower() {
    return this.#attack;
  }

  isAlive() {
    return this.#health > 0;
  }

  takeDamage(amount) {
    this.#health = Math.max(0, this.#health - amount);
  }

  attack(target) {
    console.log(`${this.#name} атакує ${target.name} і завдає ${this.#attack} шкоди.`);
    target.takeDamage(this.#attack);
  }

  showInfo() {
    console.log(`Ім'я: ${this.#name} | Здоров'я: ${this.#health} | Сила атаки: ${this.#attack}`);
  }
}

// Клас Player (Наслідування від Character)
class Player extends Character {
  #gold;

  constructor(name) {
    super(name, 100, 20);
    this.#gold = 0;
  }

  get gold() {
    return this.#gold;
  }

  addGold(amount) {
    this.#gold += amount;
  }

  // Поліморфізм: перевизначення методу атаки
  attack(target) {
    console.log(`Герой ${this.name} завдає потужного удару по ${target.name} на ${this.attackPower} шкоди!`);
    target.takeDamage(this.attackPower);
  }

  // Поліморфізм: перевизначення виводу інформації
  showInfo() {
    console.log("\n--- Характеристики персонажа ---");
    super.showInfo();
    console.log(`Золото: ${this.#gold}`);
    console.log("--------------------------------\n");
  }
}

// Клас Monster (Наслідування від Character)
class Monster extends Character {
  constructor(name = "Підземний монстр", health = 60, attack = 10) {
    super(name, health, attack);
  }

  // Поліморфізм: перевизначення методу атаки
  attack(target) {
    console.log(`${this.name} атакує ${target.name} у відповідь і завдає ${this.attackPower} шкоди!`);
    target.takeDamage(this.attackPower);
  }
}

// Клас Game (Керування ігровим процесом)
class Game {
  #player;
  #rooms;

  constructor(playerName) {
    this.#player = new Player(playerName);
    this.#rooms = ["Темний коридор", "Кімната монстра", "Скарбниця"];
  }

  fightMonster() {
    const monster = new Monster();
    console.log("Бій із монстром розпочато!");

    while (this.#player.isAlive() && monster.isAlive()) {
      this.#player.attack(monster);

      if (monster.isAlive()) {
        monster.attack(this.#player);
      }

      console.log(`Здоров'я гравця: ${this.#player.health} | Здоров'я монстра: ${monster.health}\n`);
    }

    if (this.#player.isAlive()) {
      console.log("Ви перемогли монстра та отримали 30 золота!");
      this.#player.addGold(30);
    }
  }

  checkGameResult() {
    console.log("================================");
    if (this.#player.isAlive()) {
      console.log(`Перемога! ${this.#player.name} вижив і пройшов усі кімнати!`);
    } else {
      console.log(`Поразка! ${this.#player.name} загинув у підземеллі.`);
    }
    console.log(`Зібрано золота: ${this.#player.gold}`);
    console.log("================================");
  }

  async start() {
    console.log(`Вітаємо, ${this.#player.name}!`);
    console.log("Ваша пригода починається!");

    this.#player.showInfo();

    for (let i = 0; i < this.#rooms.length; i++) {
      if (!this.#player.isAlive()) {
        break;
      }

      console.log(`Ви входите в кімнату: ${this.#rooms[i]}`);

      if (i === 0) {
        console.log("Ви натрапили на пастку і втратили 15 здоров'я!");
        this.#player.takeDamage(15);
      } else if (i === 1) {
        this.fightMonster();
      } else if (i === 2) {
        console.log("Ви знайшли скарб і отримали 100 золота!");
        this.#player.addGold(100);
      }

      this.#player.showInfo();
    }

    this.checkGameResult();
  }
}

async function main() {
  const playerName = await rl.question("Введіть ім'я героя: ");
  const game = new Game(playerName);
  await game.start();
}

main().finally(() => rl.close());


