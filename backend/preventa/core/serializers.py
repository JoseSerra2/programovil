from rest_framework import serializers
from .models import Client, Product, Order, OrderLine, OrderLocation, User
from django.contrib.auth.hashers import make_password

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'role']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)

class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

class OrderLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderLine
        fields = ['product', 'quantity', 'unit_price', 'line_total']

class OrderLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderLocation
        fields = ['latitude', 'longitude', 'accuracy_meters']

class OrderSerializer(serializers.ModelSerializer):
    lines = OrderLineSerializer(many=True)
    location = OrderLocationSerializer()
    client_id = serializers.PrimaryKeyRelatedField(
        queryset=Client.objects.all(), write_only=True
    )
    seller_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), write_only=True
    )

    client = ClientSerializer(read_only=True)
    seller = UserSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'client', 'seller', 'client_id', 'seller_id', 
                  'total', 'status', 'delivery_notes', 'lines', 'location']

    def create(self, validated_data):
        lines_data = validated_data.pop('lines')
        location_data = validated_data.pop('location')

        client = validated_data.pop('client_id')
        seller = validated_data.pop('seller_id')

        order = Order.objects.create(client=client, seller=seller, **validated_data)

        for line in lines_data:
            # calcular line_total por seguridad
            line['line_total'] = line['quantity'] * line['unit_price']
            OrderLine.objects.create(order=order, **line)

        OrderLocation.objects.create(order=order, **location_data)

        return order

